-- Sampada Residency regular apartment expenses: September-December 2026
-- Run once in the Supabase SQL Editor.
-- This intentionally deletes ONLY existing regular expenses dated in October 2026.
-- Ganesh Chaturthi expenses are stored separately and are not touched.
-- Other months are not deleted.
begin;

delete from public.expenses
where expense_date >= date '2026-10-01'
  and expense_date < date '2026-11-01';

insert into public.expenses
  (expense_date, category, vendor_name, amount, payment_mode, paid_by, description, bill_url, status)
values
  ('2026-09-01', 'Salary', '', 30500, '', '', 'Harish Salary', '', 'approved'),
  ('2026-09-01', 'BBMP Garbage', '', 6000, '', '', 'Garbage', '', 'approved'),
  ('2026-09-13', 'New Equipments / Furniture / Boards', '', 4500, '', '', 'Pressure Pump', '', 'approved'),
  ('2026-09-15', 'BWSS Kaveri Bill', '', 15590, '', '', 'Kaveri Bill', '', 'approved'),
  ('2026-09-13', 'New Equipments / Furniture / Boards', '', 33000, '', '', 'Speakers', '', 'approved'),
  ('2026-09-15', 'Salary', '', 7000, '', '', 'Harish Salary Advance', '', 'approved'),
  ('2026-09-19', 'Celebrations', '', 6000, '', '', 'Ganesha Food', '', 'approved'),
  ('2026-09-12', 'Electricity Bill', '', 34196, '', '', 'BESCOM', '', 'approved'),
  ('2026-09-17', 'New Equipments / Furniture / Boards', '', 1034, '', '', 'Speaker Wire', '', 'approved'),
  ('2026-09-21', 'Misc (Floor Cleaners, Brooms, etc.)', '', 900, '', '', 'Misc Cleaning Material', '', 'approved'),

  ('2026-10-01', 'Misc (Floor Cleaners, Brooms, etc.)', '', 459, '', '', 'Phenyl 5 Litres', '', 'approved'),
  ('2026-10-01', 'Salary', '', 30500, '', '', 'Harish Salary', '', 'approved'),
  ('2026-10-12', 'STP Maintenance', '', 50000, '', '', 'STP Bill', '', 'approved'),
  ('2026-10-01', 'BBMP Garbage', '', 6500, '', '', 'Garbage', '', 'approved'),
  ('2026-10-14', 'Diesel', '', 6310, '', '', 'Diesel', '', 'approved'),
  ('2026-10-20', 'Salary', '', 5000, '', '', 'Harish Bonus', '', 'approved'),
  ('2026-10-20', 'Celebrations', '', 1000, '', '', 'Durga Pooja Material', '', 'approved'),
  ('2026-10-12', 'Electricity Bill', '', 34705, '', '', 'BESCOM', '', 'approved'),
  ('2026-10-04', 'Garden Maintenance', '', 2000, '', '', 'Labour - Garden Area', '', 'approved'),
  ('2026-10-04', 'Garden Maintenance', '', 1000, '', '', 'Cleaning Material', '', 'approved'),
  ('2026-10-22', 'BWSS Kaveri Bill', '', 15590, '', '', 'Kaveri Bill', '', 'approved'),
  ('2026-10-04', 'Celebrations', '', 500, '', '', 'Snacks', '', 'approved'),

  ('2026-11-01', 'Salary', '', 30500, '', '', 'Harish Salary', '', 'approved'),
  ('2026-11-05', 'BBMP Garbage', '', 6500, '', '', 'Garbage', '', 'approved'),
  ('2026-11-22', 'BWSS Kaveri Bill', '', 15590, '', '', 'Kaveri Bill', '', 'approved'),
  ('2026-11-27', 'New Equipments / Furniture / Boards', '', 2258, '', '', 'Parking Lights', '', 'approved'),
  ('2026-11-13', 'Electricity Bill', '', 34681, '', '', 'BESCOM', '', 'approved'),
  ('2026-11-24', 'STP Maintenance', '', 7800, '', '', 'STP Sensors', '', 'approved'),
  ('2026-11-27', 'Building Maintenance', '', 10600, '', '', 'Water Drain Cement Cap', '', 'approved'),

  ('2026-12-01', 'Salary', '', 30500, '', '', 'Harish Salary', '', 'approved'),
  ('2026-12-05', 'BBMP Garbage', '', 6500, '', '', 'Garbage', '', 'approved'),
  ('2026-12-06', 'New Equipments / Furniture / Boards', '', 2400, '', '', 'Terrace Lights', '', 'approved'),
  ('2026-12-06', 'New Equipments / Furniture / Boards', '', 3200, '', '', 'Parking Lights - Wire and Installation', '', 'approved'),
  ('2026-12-19', 'Salary', '', 1500, '', '', 'Harish Salary Advance', '', 'approved'),
  ('2026-12-16', 'Misc (Floor Cleaners, Brooms, etc.)', '', 180, '', '', 'Brooms', '', 'approved'),
  ('2026-12-12', 'Electricity Bill', '', 30491, '', '', 'BESCOM', '', 'approved'),
  ('2026-12-09', 'STP Maintenance', '', 53840, '', '', 'STP', '', 'approved'),
  ('2026-12-07', 'Misc (Floor Cleaners, Brooms, etc.)', '', 405, '', '', 'Room Spray', '', 'approved'),
  ('2026-12-06', 'Building Maintenance', '', 10000, '', '', 'Mosquito Spray', '', 'approved'),
  ('2026-12-19', 'BWSS Kaveri Bill', '', 15590, '', '', 'Kaveri Bill', '', 'approved');

commit;

-- Expected inserted totals:
-- September: 10 entries / INR 138,720
-- October:   12 entries / INR 153,564
-- November:   7 entries / INR 107,929
-- December:  11 entries / INR 154,606
-- Grand total: 40 entries / INR 554,819
