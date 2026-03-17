INSERT INTO category_groups (id, name) VALUES
    (1, 'Main Arm/Off Arm'),
    (2, 'Armor'),
    (3, 'Items'),
    (4, 'Housing')
ON CONFLICT DO NOTHING;