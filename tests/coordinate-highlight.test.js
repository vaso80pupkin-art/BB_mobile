'use strict';

const { test } = require('node:test');
const assert = require('assert/strict');
const THREE = require('three');
const { create } = require('../js/dev/coordinate-highlight.js');

function geometrySnapshot(geometry) {
  const attributes = {};
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    attributes[name] = {
      attribute,
      array: attribute.array,
      values: Array.from(attribute.array),
      itemSize: attribute.itemSize,
      normalized: attribute.normalized,
    };
  }

  const boundingBox = geometry.boundingBox
    ? {
        object: geometry.boundingBox,
        min: geometry.boundingBox.min.clone(),
        max: geometry.boundingBox.max.clone(),
      }
    : null;
  const boundingSphere = geometry.boundingSphere
    ? {
        object: geometry.boundingSphere,
        center: geometry.boundingSphere.center.clone(),
        radius: geometry.boundingSphere.radius,
      }
    : null;

  return {
    object: geometry,
    attributes,
    index: geometry.index
      ? {
          object: geometry.index,
          array: geometry.index.array,
          values: Array.from(geometry.index.array),
          itemSize: geometry.index.itemSize,
        }
      : null,
    boundingBox,
    boundingSphere,
  };
}

function assertGeometryUnchanged(geometry, snapshot) {
  assert.strictEqual(geometry, snapshot.object);
  assert.deepEqual(Object.keys(geometry.attributes), Object.keys(snapshot.attributes));
  for (const [name, before] of Object.entries(snapshot.attributes)) {
    const after = geometry.attributes[name];
    assert.strictEqual(after, before.attribute, `attribute object changed: ${name}`);
    assert.strictEqual(after.array, before.array, `attribute buffer changed: ${name}`);
    assert.deepEqual(Array.from(after.array), before.values, `attribute values changed: ${name}`);
    assert.equal(after.itemSize, before.itemSize);
    assert.equal(after.normalized, before.normalized);
  }

  if (snapshot.index) {
    assert.strictEqual(geometry.index, snapshot.index.object);
    assert.strictEqual(geometry.index.array, snapshot.index.array);
    assert.deepEqual(Array.from(geometry.index.array), snapshot.index.values);
    assert.equal(geometry.index.itemSize, snapshot.index.itemSize);
  } else {
    assert.equal(geometry.index, null);
  }

  if (snapshot.boundingBox) {
    assert.strictEqual(geometry.boundingBox, snapshot.boundingBox.object);
    assert.deepEqual(geometry.boundingBox.min, snapshot.boundingBox.min);
    assert.deepEqual(geometry.boundingBox.max, snapshot.boundingBox.max);
  } else {
    assert.equal(geometry.boundingBox, null);
  }

  if (snapshot.boundingSphere) {
    assert.strictEqual(geometry.boundingSphere, snapshot.boundingSphere.object);
    assert.deepEqual(geometry.boundingSphere.center, snapshot.boundingSphere.center);
    assert.equal(geometry.boundingSphere.radius, snapshot.boundingSphere.radius);
  } else {
    assert.equal(geometry.boundingSphere, null);
  }
}

function materialSnapshot(material) {
  return {
    object: material,
    color: material.color ? material.color.getHex() : null,
    opacity: material.opacity,
    transparent: material.transparent,
    depthTest: material.depthTest,
    depthWrite: material.depthWrite,
  };
}

function assertMaterialUnchanged(material, snapshot) {
  assert.strictEqual(material, snapshot.object);
  assert.equal(material.color ? material.color.getHex() : null, snapshot.color);
  assert.equal(material.opacity, snapshot.opacity);
  assert.equal(material.transparent, snapshot.transparent);
  assert.equal(material.depthTest, snapshot.depthTest);
  assert.equal(material.depthWrite, snapshot.depthWrite);
}

function disposeCounter(resource) {
  let count = 0;
  resource.addEventListener('dispose', () => {
    count += 1;
  });
  return () => count;
}

function assertMatrixClose(actual, expected, message = 'matrix mismatch') {
  assert.equal(actual.elements.length, expected.elements.length);
  for (let i = 0; i < actual.elements.length; i += 1) {
    assert.ok(
      Math.abs(actual.elements[i] - expected.elements[i]) < 1e-6,
      `${message} at element ${i}: ${actual.elements[i]} vs ${expected.elements[i]}`,
    );
  }
}

function worldBoxOf(object) {
  object.updateMatrixWorld(true);
  const position = object.geometry.attributes.position;
  const box = new THREE.Box3();
  const point = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    point.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld);
    box.expandByPoint(point);
  }
  return box;
}

function assertBoxExact(box, min, max) {
  for (const axis of ['x', 'y', 'z']) {
    assert.ok(Math.abs(box.min[axis] - min[axis]) < 1e-9, `wall min.${axis} changed`);
    assert.ok(Math.abs(box.max[axis] - max[axis]) < 1e-9, `wall max.${axis} changed`);
  }
}

function largePositionGeometry() {
  const count = 12001;
  const values = new Float32Array(count * 3);
  values[0] = -7;
  values[1] = -11;
  values[2] = -13;
  values[3] = 17;
  values[4] = 19;
  values[5] = 23;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(values, 3));
  return geometry;
}

test('create starts with no overlay', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();

  assert.deepEqual(scene.children, []);
  assert.equal(api.sync(), true);
  assert.deepEqual(scene.children, []);
});

test('selection creates one overlay and preserves source geometry, buffers, caches, colors, and material arrays', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const geometry = new THREE.BoxGeometry(2, 3, 4);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const materialA = new THREE.MeshBasicMaterial({ color: 0x123456, transparent: true, opacity: 0.37 });
  const materialB = new THREE.MeshBasicMaterial({ color: 0x654321 });
  const materialArray = [materialA, materialB];
  const mesh = new THREE.Mesh(geometry, materialArray);
  scene.add(mesh);

  const geometryBefore = geometrySnapshot(geometry);
  const materialsBefore = materialArray.map(materialSnapshot);
  const materialArrayBefore = mesh.material;

  assert.equal(api.select(mesh, scene), true);
  assert.equal(scene.children.length, 2);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  assert.ok(overlay);
  assert.strictEqual(mesh.geometry, geometry);
  assert.strictEqual(mesh.material, materialArrayBefore);
  assert.strictEqual(mesh.material[0], materialA);
  assert.strictEqual(mesh.material[1], materialB);
  assertGeometryUnchanged(geometry, geometryBefore);
  assertMaterialUnchanged(materialA, materialsBefore[0]);
  assertMaterialUnchanged(materialB, materialsBefore[1]);

  assert.notStrictEqual(overlay.geometry, geometry);
  assert.equal(overlay.userData.coordinateHighlight, true);
  assert.equal(overlay.userData.mode, 'edges');
  assert.equal(overlay.material.color.getHex(), 0xffd66b);
  assert.equal(overlay.material.opacity, 0.9);
  assert.equal(overlay.material.transparent, true);
  assert.equal(overlay.material.depthTest, false);
  assert.equal(overlay.material.depthWrite, false);
  assert.equal(overlay.material.toneMapped, false);
});

test('shared source material and material identity remain untouched', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const shared = new THREE.MeshBasicMaterial({ color: 0x0badc0, transparent: true, opacity: 0.42 });
  const first = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), shared);
  const second = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), shared);
  scene.add(first, second);
  const before = materialSnapshot(shared);

  assert.equal(api.select(first, scene), true);
  assert.strictEqual(first.material, shared);
  assert.strictEqual(second.material, shared);
  assertMaterialUnchanged(shared, before);
  assert.equal(scene.children.filter((child) => child.name === 'coordinate-selection-highlight').length, 1);
});

test('reselection disposes only the previous overlay geometry and material', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const first = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 3), new THREE.MeshBasicMaterial());
  const second = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial());
  scene.add(first, second);

  assert.equal(api.select(first, scene), true);
  const oldOverlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  const oldGeometryDispose = disposeCounter(oldOverlay.geometry);
  const oldMaterialDispose = disposeCounter(oldOverlay.material);

  assert.equal(api.select(second, scene), true);
  assert.equal(oldGeometryDispose(), 1);
  assert.equal(oldMaterialDispose(), 1);
  assert.equal(scene.children.filter((child) => child.name === 'coordinate-selection-highlight').length, 1);
  assert.ok(scene.children.includes(second));
  assert.ok(!scene.children.includes(oldOverlay));
});

test('clear is idempotent and disposes its own resources once', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  scene.add(mesh);

  assert.equal(api.select(mesh, scene), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  const geometryDispose = disposeCounter(overlay.geometry);
  const materialDispose = disposeCounter(overlay.material);

  api.clear();
  api.clear();
  assert.equal(geometryDispose(), 1);
  assert.equal(materialDispose(), 1);
  assert.equal(scene.children.includes(overlay), false);
  assert.equal(api.sync(), true);
});

test('overlay raycast is a no-op and does not become a selectable source', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  scene.add(mesh);
  assert.equal(api.select(mesh, scene), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  const intersections = [];

  assert.doesNotThrow(() => overlay.raycast({ ray: 'synthetic' }, intersections));
  assert.deepEqual(intersections, []);
  assert.notStrictEqual(overlay.raycast, THREE.LineSegments.prototype.raycast);
});

test('nested mesh transform follows a rotated and non-identity scene', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  scene.position.set(11, -7, 5);
  scene.rotation.set(0.31, -0.47, 0.22);
  scene.scale.set(1.4, 0.8, 1.2);
  const parent = new THREE.Group();
  parent.position.set(-2, 3, 4);
  parent.rotation.set(-0.2, 0.35, 0.51);
  parent.scale.set(0.7, 1.3, 0.9);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 3), new THREE.MeshBasicMaterial());
  mesh.position.set(6, -1, 2);
  mesh.rotation.set(0.12, 0.64, -0.18);
  mesh.scale.set(1.1, 0.9, 1.25);
  scene.add(parent);
  parent.add(mesh);

  assert.equal(api.select(mesh, scene), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  scene.updateMatrixWorld(true);
  mesh.updateMatrixWorld(true);
  assertMatrixClose(overlay.matrixWorld, mesh.matrixWorld, 'nested transformed overlay');
  assert.equal(overlay.parent, scene);
});

test('selects only the requested instanced mesh instance and rejects invalid ids', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const geometry = new THREE.BoxGeometry(1, 2, 1);
  const material = new THREE.MeshBasicMaterial();
  const instanced = new THREE.InstancedMesh(geometry, material, 3);
  const matrix0 = new THREE.Matrix4().makeTranslation(1, 0, 0);
  const matrix1 = new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(10, 20, 30);
  const matrix2 = new THREE.Matrix4().makeTranslation(-50, 4, 8);
  instanced.setMatrixAt(0, matrix0);
  instanced.setMatrixAt(1, matrix1);
  instanced.setMatrixAt(2, matrix2);
  instanced.position.set(3, 5, 7);
  scene.add(instanced);

  assert.equal(api.select(instanced, scene, { instanceId: 1 }), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  const expected = instanced.matrixWorld.clone().multiply(matrix1);
  assertMatrixClose(overlay.matrixWorld, expected, 'selected instance transform');
  assert.equal(overlay.userData.mode, 'edges');
  assert.equal(scene.children.filter((child) => child.name === 'coordinate-selection-highlight').length, 1);

  assert.equal(api.select(instanced, scene, { instanceId: 3 }), false);
  assert.equal(api.select(instanced, scene, { instanceId: -1 }), false);
  assert.equal(api.select(instanced, scene, { instanceId: 1.5 }), false);
  assert.equal(scene.children.filter((child) => child.name === 'coordinate-selection-highlight').length, 0);
});

test('sync clears a selection when an instanced source id becomes invalid', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const instanced = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial(),
    2,
  );
  scene.add(instanced);

  assert.equal(api.select(instanced, scene, { instanceId: 1 }), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  const geometryDispose = disposeCounter(overlay.geometry);
  const materialDispose = disposeCounter(overlay.material);
  instanced.count = 1;

  assert.equal(api.sync(), false);
  assert.equal(scene.children.includes(overlay), false);
  assert.equal(geometryDispose(), 1);
  assert.equal(materialDispose(), 1);
  assert.equal(api.sync(), true);
});

test('wallBounds use exact world bounds even for a large source geometry', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  scene.position.set(100, -20, 40);
  scene.rotation.set(0.2, -0.3, 0.4);
  const mesh = new THREE.Mesh(largePositionGeometry(), new THREE.MeshBasicMaterial({ color: 0x13579b }));
  scene.add(mesh);
  const min = { x: -17, y: -19, z: -23 };
  const max = { x: 101, y: 103, z: 107 };

  assert.equal(api.select(mesh, scene, { wallBounds: { min, max } }), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  assert.equal(overlay.userData.mode, 'wall');
  assertBoxExact(worldBoxOf(overlay), min, max);
});

test('large geometry falls back to a bounds outline', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const geometry = largePositionGeometry();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
  mesh.position.set(4, 5, 6);
  scene.add(mesh);

  assert.equal(api.select(mesh, scene), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  assert.equal(overlay.userData.mode, 'bounds');
  const local = new THREE.Box3().setFromBufferAttribute(geometry.attributes.position);
  const world = worldBoxOf(overlay);
  assert.ok(world.min.distanceTo(local.min.clone().add(mesh.position)) < 1e-9);
  assert.ok(world.max.distanceTo(local.max.clone().add(mesh.position)) < 1e-9);
});

test('sync hides and reactivates the overlay with source visibility', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  scene.add(mesh);

  assert.equal(api.select(mesh, scene), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  assert.equal(overlay.visible, true);
  mesh.visible = false;
  assert.equal(api.sync(), true);
  assert.equal(overlay.visible, false);
  mesh.visible = true;
  assert.equal(api.sync(), true);
  assert.equal(overlay.visible, true);
});

test('sync returns false and cleans up when the source is detached', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  scene.add(mesh);

  assert.equal(api.select(mesh, scene), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  const geometryDispose = disposeCounter(overlay.geometry);
  const materialDispose = disposeCounter(overlay.material);
  scene.remove(mesh);

  assert.equal(api.sync(), false);
  assert.equal(scene.children.includes(overlay), false);
  assert.equal(geometryDispose(), 1);
  assert.equal(materialDispose(), 1);
});

test('onBeforeRender updates a moved door transform without a renderer', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshBasicMaterial());
  scene.add(mesh);
  assert.equal(api.select(mesh, scene), true);
  const overlay = scene.children.find((child) => child.name === 'coordinate-selection-highlight');
  const geometry = overlay.geometry;
  const before = overlay.matrixWorld.clone();

  mesh.position.set(12, -4, 8);
  mesh.rotation.set(0.3, 0.4, -0.2);
  mesh.updateMatrixWorld(true);
  overlay.onBeforeRender();

  assert.notDeepEqual(overlay.matrixWorld.elements, before.elements);
  assertMatrixClose(overlay.matrixWorld, mesh.matrixWorld, 'moved source overlay');
  assert.strictEqual(overlay.geometry, geometry);
});

test('failed world.add after attachment removes and disposes only owned resources', (t) => {
  const api = create(THREE);
  t.after(() => api.clear());
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  scene.add(mesh);
  const realAdd = scene.add;
  let attemptedOverlay;
  let geometryDispose;
  let materialDispose;
  scene.add = function addThenFail(object) {
    attemptedOverlay = object;
    geometryDispose = disposeCounter(object.geometry);
    materialDispose = disposeCounter(object.material);
    THREE.Object3D.prototype.add.call(this, object);
    throw new Error('synthetic world.add failure');
  };

  assert.throws(
    () => {
      api.select(mesh, scene);
    },
    /synthetic world\.add failure/,
  );
  scene.add = realAdd;
  assert.ok(attemptedOverlay);
  assert.equal(geometryDispose(), 1);
  assert.equal(materialDispose(), 1);
  assert.deepEqual(scene.children, [mesh]);
});
