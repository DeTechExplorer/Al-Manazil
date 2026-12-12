UPDATE users u
SET email = lower(trim(u.email))
WHERE u.email <> lower(trim(u.email))
  AND NOT EXISTS (
      SELECT 1 FROM users other
      WHERE other.user_id <> u.user_id AND lower(trim(other.email)) = lower(trim(u.email))
  );

UPDATE otp_verifications SET email = lower(trim(email)) WHERE email <> lower(trim(email));

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM users GROUP BY lower(email) HAVING count(*) > 1
    ) THEN
        CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_key ON users (lower(email));
    ELSE
        RAISE NOTICE 'Some accounts share an email in different letter case. Merge or remove them, then run this file again.';
    END IF;
END $$;
