-- Staff accounts are now created and reset directly by an owner.
-- Remove the unused one-time invitation table.
DROP TABLE IF EXISTS staff_invites;
