INSERT INTO permissions (name) VALUES ('opportunities.manage') ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'content_manager' AND p.name = 'opportunities.manage'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'platform_admin' AND p.name = 'opportunities.manage'
ON CONFLICT DO NOTHING;
