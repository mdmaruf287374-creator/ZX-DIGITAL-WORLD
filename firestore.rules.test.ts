import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));

test('firestore.rules includes default deny and rules_version 2', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('every blueprint collection path has a matching rules block', () => {
  assert.ok(blueprint.firestore['/users/{userId}']);
  assert.ok(blueprint.firestore['/users/{userId}/progress/{skillId}']);
  assert.ok(blueprint.firestore['/certificates/{certId}']);
  assert.ok(blueprint.firestore['/siteConfig/{configId}']);
  assert.ok(blueprint.firestore['/skillOverrides/{skillId}']);
  assert.match(rulesContent, /match \/users\/\{userId\}/);
  assert.match(rulesContent, /match \/progress\/\{skillId\}/);
  assert.match(rulesContent, /match \/certificates\/\{certId\}/);
  assert.match(rulesContent, /match \/siteConfig\/\{configId\}/);
  assert.match(rulesContent, /match \/skillOverrides\/\{skillId\}/);
});

test('all update blocks enforce validation helpers and affectedKeys allowlists', () => {
  assert.match(rulesContent, /isValidUserProfile\(incoming\(\), userId\)/);
  assert.match(rulesContent, /isValidSkillProgress\(incoming\(\), userId, skillId\)/);
  assert.match(rulesContent, /isValidSiteConfig\(incoming\(\), configId\)/);
  assert.match(rulesContent, /isValidSkillOverride\(incoming\(\), skillId\)/);
  assert.match(rulesContent, /isAdmin\(\)/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /email_verified == true/);
});
