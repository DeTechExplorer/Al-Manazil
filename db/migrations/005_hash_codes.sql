-- One-time codes are now stored as an HMAC-SHA256 hash instead of the plain code.
ALTER TABLE otp_verifications ALTER COLUMN otp_code TYPE VARCHAR(64);

-- Codes saved before this change are plain text, so retire them.
UPDATE otp_verifications SET is_used = true WHERE length(otp_code) < 64;
