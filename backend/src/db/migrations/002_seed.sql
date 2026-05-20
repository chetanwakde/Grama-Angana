-- Seed data: 10 placeholder community halls + sample events + maintenance items
-- Run AFTER schema.sql

-- Insert a default admin user (update email after first login)
INSERT INTO users (id, email, name, role) VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@gramaangana.app', 'Panchayat Admin', 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'keyholder1@gramaangana.app', 'Raju Patil', 'keyholder'),
  ('00000000-0000-0000-0000-000000000003', 'resident1@gramaangana.app', 'Sita Devi', 'resident'),
  ('00000000-0000-0000-0000-000000000004', 'resident2@gramaangana.app', 'Mahesh Kumar', 'resident')
ON CONFLICT (email) DO NOTHING;

-- 10 Community Halls (placeholder Karnataka villages)
INSERT INTO halls (id, name, village, district, state, capacity, amenities, lat, lng) VALUES
  ('h1000000-0000-0000-0000-000000000001', 'Gram Panchayat Bhavan', 'Basavakalyan', 'Bidar', 'Karnataka', 200, ARRAY['Fans','Chairs','Stage','Toilets'], 17.8747, 76.9503),
  ('h1000000-0000-0000-0000-000000000002', 'Ambedkar Community Hall', 'Humnabad', 'Bidar', 'Karnataka', 150, ARRAY['Fans','Chairs','Projector'], 17.7697, 76.9570),
  ('h1000000-0000-0000-0000-000000000003', 'Vivekananda Samudaya Bhavana', 'Bhalki', 'Bidar', 'Karnataka', 120, ARRAY['Fans','Chairs'], 17.9924, 76.3586),
  ('h1000000-0000-0000-0000-000000000004', 'Nehru Yuva Kendra', 'Aurad', 'Bidar', 'Karnataka', 100, ARRAY['Fans','Chairs','Generator'], 17.5503, 77.2333),
  ('h1000000-0000-0000-0000-000000000005', 'Rajiv Gandhi Community Center', 'Chitguppa', 'Bidar', 'Karnataka', 180, ARRAY['Fans','Chairs','Toilets','Stage'], 17.7819, 77.0711),
  ('h1000000-0000-0000-0000-000000000006', 'Bharat Mata Angana', 'Mannaekhelli', 'Bidar', 'Karnataka', 80, ARRAY['Fans','Chairs'], 17.6000, 76.9500),
  ('h1000000-0000-0000-0000-000000000007', 'Deendayal Upadhyaya Hall', 'Kamalnagar', 'Bidar', 'Karnataka', 130, ARRAY['Fans','Chairs','Projector','Generator'], 17.6706, 77.0000),
  ('h1000000-0000-0000-0000-000000000008', 'Shivaji Samudaya Bhavana', 'Udgir Road', 'Bidar', 'Karnataka', 90, ARRAY['Fans','Chairs'], 17.8000, 76.8000),
  ('h1000000-0000-0000-0000-000000000009', 'Anna Bhau Sathe Hall', 'Sirguppa Colony', 'Bidar', 'Karnataka', 110, ARRAY['Fans','Chairs','Stage'], 17.7500, 76.9200),
  ('h1000000-0000-0000-0000-00000000000a', 'Savitribai Phule Angana', 'Janwada', 'Bidar', 'Karnataka', 75, ARRAY['Fans','Chairs'], 17.8100, 76.9800)
ON CONFLICT DO NOTHING;

-- Assign keyholder for first hall
INSERT INTO keyholders (user_id, hall_id, active_from, active_until) VALUES
  ('00000000-0000-0000-0000-000000000002', 'h1000000-0000-0000-0000-000000000001', CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days')
ON CONFLICT DO NOTHING;

-- 10 sample events
INSERT INTO events (hall_id, created_by, title, description, organiser, event_date, ai_summary) VALUES
  ('h1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Village Health Camp', 'Free medical check-up for all residents. Doctors from district hospital will attend.', 'PHC Basavakalyan', NOW() + INTERVAL '2 days', 'Free health check-up camp at Gram Panchayat Bhavan in 2 days — doctors from the district hospital will be available for all residents.'),
  ('h1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Youth Sports Day', 'Annual kabaddi and volleyball tournament for youth.', 'Youth Club', NOW() + INTERVAL '5 days', 'Annual sports day featuring kabaddi and volleyball — open to all youth in the village!'),
  ('h1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Self-Help Group Meeting', 'Monthly meeting for women SHG members to discuss savings and loan updates.', 'Mahila SHG', NOW() + INTERVAL '1 day', 'Monthly SHG women''s meeting — savings review and loan updates will be discussed.'),
  ('h1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Skill Training Workshop', 'Tailoring and embroidery training sponsored by PMKVY.', 'PMKVY Center', NOW() + INTERVAL '7 days', 'Free tailoring and embroidery workshop under PMKVY scheme — register at the Panchayat office.'),
  ('h1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Gram Sabha Meeting', 'Quarterly gram sabha to discuss village budget and development plans.', 'Gram Panchayat', NOW() + INTERVAL '10 days', 'Quarterly Gram Sabha — attend to have your voice heard on village development and budget allocation.'),
  ('h1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Yoga & Wellness Camp', 'Morning yoga sessions for 5 days led by certified trainer.', 'Rotary Club', NOW() + INTERVAL '3 days', '5-day morning yoga camp by a certified trainer — free for all, healthy living for the community!'),
  ('h1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Kannada Rajyotsava Celebration', 'Cultural programs, folk dance and music to celebrate Karnataka Formation Day.', 'Panchayat', NOW() + INTERVAL '14 days', 'Celebrate Kannada Rajyotsava with folk dance, music and cultural programs — everyone welcome!'),
  ('h1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Farmers Advisory Meeting', 'Kharif season crop selection and soil testing advisory by agriculture officer.', 'Agriculture Dept', NOW() + INTERVAL '4 days', 'Farming advisory meeting — agriculture officer will guide on kharif crop selection and soil testing.'),
  ('h1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Digital Literacy Workshop', 'Learn to use smartphones for banking, farming apps, and government schemes.', 'CSC Operator', NOW() + INTERVAL '6 days', 'Learn smartphone skills — banking, government apps and farming tools in simple Kannada!'),
  ('h1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Blood Donation Camp', 'Voluntary blood donation drive in partnership with district hospital.', 'Red Cross', NOW() + INTERVAL '8 days', 'Blood donation camp with the Red Cross — save lives by donating blood at the community hall.')
ON CONFLICT DO NOTHING;

-- 10 maintenance items
INSERT INTO maintenance_items (hall_id, reported_by, title, description, estimated_cost, pledged_amount, urgency_score) VALUES
  ('h1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'Replace 4 Ceiling Fans', 'Old fans are making noise and one is not working at all.', 8000.00, 3200.00, 9),
  ('h1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', 'Fix Broken Chairs (20 pcs)', '20 plastic chairs have broken legs — unsafe for elderly visitors.', 6000.00, 1500.00, 8),
  ('h1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'Repair Leaking Roof', 'Water seeps in during rain near the stage area, damaging the floor.', 25000.00, 8000.00, 10),
  ('h1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'New LED Lights (10 units)', 'Existing tube lights are dim. LED replacements will save electricity.', 4500.00, 4500.00, 6),
  ('h1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000003', 'Paint Hall Interior', 'Walls are peeling and discoloured. Full interior repaint needed.', 15000.00, 2000.00, 5),
  ('h1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000004', 'Install Drinking Water Tank', 'No drinking water facility in the hall. Need 1000L tank with tap.', 12000.00, 5500.00, 9),
  ('h1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'Fix Main Door Lock', 'The main entrance lock is broken — hall security is at risk.', 1500.00, 1500.00, 10),
  ('h1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000004', 'Buy Plastic Chairs (30 pcs)', 'Not enough seating for large gatherings. Need 30 more chairs.', 9000.00, 3000.00, 7),
  ('h1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000003', 'Repair Toilet Block', 'Women''s toilet is non-functional. Urgent repair needed.', 18000.00, 6000.00, 10),
  ('h1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000004', 'Install CCTV Camera', 'Security camera for main entrance to deter vandalism.', 7000.00, 1200.00, 6)
ON CONFLICT DO NOTHING;

-- Update funded item (Fix Main Door Lock is 100% funded)
UPDATE maintenance_items SET status = 'funded', funded_at = NOW()
WHERE title = 'Fix Main Door Lock';

-- Update LED Lights to funded too
UPDATE maintenance_items SET status = 'funded', funded_at = NOW()
WHERE title = 'New LED Lights (10 units)';
