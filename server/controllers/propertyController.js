import pool from "../config/db.js";
import { IS_LISTED, OCCUPANCY, findListedProperty } from "../utils/availability.js";

export const getPublicProperties = async (req, res) => {
    try {
        const {
            emirate,
            min_price,
            max_price,
            bedrooms,
            page = 1,
            limit = 20,
        } = req.query;

        const whereClauses = [IS_LISTED];
        const params = [];
        let paramIndex = 1;

        if (emirate) {
            whereClauses.push(`p.emirate = $${paramIndex++}`);
            params.push(emirate);
        }

        if (bedrooms) {
            whereClauses.push(`p.bedrooms >= $${paramIndex++}`);
            params.push(Number(bedrooms));
        }

        if (min_price) {
            whereClauses.push(`COALESCE(p.yearly_rate, p.monthly_rate * 12) >= $${paramIndex++}`);
            params.push(Number(min_price));
        }

        if (max_price) {
            whereClauses.push(`COALESCE(p.yearly_rate, p.monthly_rate * 12) <= $${paramIndex++}`);
            params.push(Number(max_price));
        }

        const pageNum = Math.max(1, Math.floor(Number(page)) || 1);
        const limitNum = Math.min(100, Math.max(1, Math.floor(Number(limit)) || 20));
        const offset = (pageNum - 1) * limitNum;

        const totalResult = await pool.query(
            `SELECT COUNT(*)::int AS total FROM properties p WHERE ${whereClauses.join(" AND ")}`,
            params
        );

        params.push(limitNum);
        const limitIndex = paramIndex++;
        params.push(offset);
        const offsetIndex = paramIndex++;

        const query = `
            SELECT
                p.property_id,
                p.title,
                p.location,
                p.description,
                p.emirate,
                p.bedrooms,
                p.bathrooms,
                p.area_sqft,
                p.monthly_rate,
                p.yearly_rate,
                p.rental_types,
                p.property_type,
                p.furnishing_status,
                p.available_from,
                p.featured,
                p.is_verified,
                p.view_count,
                p.payment_terms,
                p.property_status,
                p.created_at,
                p.landlord_user_id,
                (
                    SELECT image_url FROM property_images
                    WHERE property_id = p.property_id AND is_primary = true
                    LIMIT 1
                ) AS primary_image_url,
                COALESCE(lpp.display_name, lp.full_name) AS landlord_display_name,
                lpp.public_phone AS landlord_phone,
                lpp.experience_years AS landlord_experience,
                lpp.show_contact_info,
                COALESCE(
                        (SELECT json_agg(amenity_name ORDER BY amenity_name)
                         FROM property_amenities WHERE property_id = p.property_id),
                        '[]'::json
                ) AS amenities,
                COALESCE(
                        (SELECT json_agg(image_url ORDER BY is_primary DESC, uploaded_at ASC)
                         FROM property_images WHERE property_id = p.property_id),
                        '[]'::json
                ) AS all_images
            FROM properties p
                     LEFT JOIN landlord_public_profiles lpp ON lpp.user_id = p.landlord_user_id
                     LEFT JOIN landlord_profiles lp ON lp.user_id = p.landlord_user_id
            WHERE ${whereClauses.join(" AND ")}
            ORDER BY p.featured DESC, p.created_at DESC, p.property_id DESC
                LIMIT $${limitIndex} OFFSET $${offsetIndex}
        `;

        const result = await pool.query(query, params);

        return res.json({
            page: pageNum,
            limit: limitNum,
            total: totalResult.rows[0].total,
            count: result.rowCount,
            properties: result.rows,
        });
    } catch (err) {
        console.error("getPublicProperties error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};


export const getPropertyById = async (req, res) => {
    const { id } = req.params;

    try {
        const propertyResult = await pool.query(
            `
      SELECT
        p.*,
        COALESCE(lpp.display_name, lp.full_name) AS landlord_display_name,
        lpp.about_section AS landlord_about,
        lpp.profile_photo_url AS landlord_profile_photo,
        lpp.public_phone AS landlord_phone,
        lpp.public_email AS landlord_email,
        lpp.experience_years AS landlord_experience,
        lpp.show_contact_info
      FROM properties p
      LEFT JOIN landlord_public_profiles lpp 
        ON lpp.user_id = p.landlord_user_id
      LEFT JOIN landlord_profiles lp
        ON lp.user_id = p.landlord_user_id
      WHERE p.property_id = $1
      `,
            [id]
        );

        if (propertyResult.rowCount === 0) {
            return res.status(404).json({ message: "Property not found" });
        }

        const property = propertyResult.rows[0];

        const imagesResult = await pool.query(
            `
      SELECT image_id, image_url, is_primary, uploaded_at
      FROM property_images
      WHERE property_id = $1
      ORDER BY is_primary DESC, uploaded_at ASC
      `,
            [id]
        );

        const amenitiesResult = await pool.query(
            `
      SELECT amenity_id, amenity_name
      FROM property_amenities
      WHERE property_id = $1
      ORDER BY amenity_name ASC
      `,
            [id]
        );

        return res.json({
            property,
            images: imagesResult.rows,
            amenities: amenitiesResult.rows,
        });
    } catch (err) {
        console.error("getPropertyById error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};


export const createProperty = async (req, res) => {
    const { user_id, role } = req.user;

    if (role !== "landlord") {return res.status(403).json({ message: "Landlord access only" });}
    const {
        title, description, location, address,
        emirate, bedrooms,
        bathrooms, area_sqft,
        rental_types, daily_rate,
        monthly_rate, yearly_rate,
        minimum_stay_days, maximum_stay_days,
        property_type, furnishing_status, available_from, payment_terms, amenities
    } = req.body;

    if (!title || !location || !emirate) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    try {
        const result = await pool.query(
            `  INSERT INTO properties (
        landlord_user_id,
        title,   description,   location,
        emirate,  bedrooms,
        bathrooms,   area_sqft,
        rental_types,  daily_rate, monthly_rate,
        yearly_rate,minimum_stay_days,  maximum_stay_days,
        property_type,  furnishing_status,  available_from,  payment_terms, address
      )  VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8,
        $9, $10, $11, $12,
        $13, $14, $15,$16,$17,$18, $19
      )
      RETURNING *  `,
            [
                user_id,
                title,
                description || null,
                location,
                emirate,
                bedrooms ?? 0,
                bathrooms ?? 0,
                area_sqft ?? null,
                rental_types && rental_types.length ? rental_types : ["monthly"],
                daily_rate ?? null,
                monthly_rate ?? null,
                yearly_rate ?? null,
                minimum_stay_days ?? 1,
                maximum_stay_days ?? null,
                property_type || 'apartment',
                furnishing_status || 'unfurnished',
                available_from || null,
                payment_terms || null,
                address || null
            ]
        );

        const property = result.rows[0];

        if (amenities && amenities.length > 0) {
            const amenityValues = amenities.map((_, i) => `($1, $${i + 2})`).join(', ');
            await pool.query(
                `INSERT INTO property_amenities (property_id, amenity_name) VALUES ${amenityValues}`,
                [property.property_id, ...amenities]
            );
        }
        return res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("createProperty error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};


export const updateProperty = async (req, res) => {
    const { user_id, role } = req.user;
    const { id } = req.params;

    if (role !== "landlord") {
        return res.status(403).json({ message: "Landlord access only" });
    }

    const {
        title,
        description,
        location,
        emirate,
        bedrooms,
        bathrooms,
        area_sqft,
        rental_types,
        daily_rate,
        monthly_rate,
        yearly_rate,
        minimum_stay_days,
        maximum_stay_days,
        property_status,
        property_type,
        furnishing_status,
        available_from,
        address,
        amenities
    } = req.body;

    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await client.query(
            `
      UPDATE properties
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        location = COALESCE($3, location),
        emirate = COALESCE($4, emirate),
        bedrooms = COALESCE($5, bedrooms),
        bathrooms = COALESCE($6, bathrooms),
        area_sqft = COALESCE($7, area_sqft),
        rental_types = COALESCE($8, rental_types),
        daily_rate = COALESCE($9, daily_rate),
        monthly_rate = COALESCE($10, monthly_rate),
        yearly_rate = COALESCE($11, yearly_rate),
        minimum_stay_days = COALESCE($12, minimum_stay_days),
        maximum_stay_days = COALESCE($13, maximum_stay_days),
        property_status = COALESCE($14, property_status),
        property_type = COALESCE($15, property_type),
        furnishing_status = COALESCE($16, furnishing_status),
        available_from = COALESCE($17, available_from),
        address = COALESCE($20, address)
      WHERE property_id = $18 AND landlord_user_id = $19
      RETURNING *
      `,
            [
                title || null,
                description || null,
                location || null,
                emirate || null,
                bedrooms ?? null,
                bathrooms ?? null,
                area_sqft ?? null,
                rental_types && rental_types.length ? rental_types : null,
                daily_rate ?? null,
                monthly_rate ?? null,
                yearly_rate ?? null,
                minimum_stay_days ?? null,
                maximum_stay_days ?? null,
                ["available", "occupied", "maintenance"].includes(property_status) ? property_status : null,
                property_type || null,
                furnishing_status || null,
                available_from || null,
                id,
                user_id,
                address || null,
            ]
        );

        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            return res
                .status(404)
                .json({ message: "Property not found or not owned by landlord" });
        }

        if (Array.isArray(amenities)) {
            await client.query("DELETE FROM property_amenities WHERE property_id = $1", [id]);
            for (const name of amenities) {
                await client.query(
                    "INSERT INTO property_amenities (property_id, amenity_name) VALUES ($1, $2)",
                    [id, name]
                );
            }
        }

        await client.query("COMMIT");
        return res.json(result.rows[0]);
    } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("updateProperty error:", err);
        return res.status(500).json({ message: "Server error" });
    } finally {
        client.release();
    }
};


export const getMyProperties = async (req, res) => {
    const { user_id, role } = req.user;
    if (role !== "landlord") return res.status(403).json({ message: "Landlord access only" });

    try {
        const result = await pool.query(
            `SELECT
                 p.property_id,
                 p.title,
                 p.location,
                 p.emirate,
                 p.bedrooms,
                 p.bathrooms,
                 p.area_sqft,
                 p.daily_rate,
                 p.monthly_rate,
                 p.yearly_rate,
                 ${OCCUPANCY} AS property_status,
                 p.property_type,
                 p.furnishing_status,
                 p.featured,
                 p.is_verified,
                 p.view_count,
                 p.created_at,
                 (
                     SELECT image_url FROM property_images
                     WHERE property_id = p.property_id AND is_primary = true
                     LIMIT 1
                 ) AS primary_image_url,
                 COALESCE(
                         (SELECT json_agg(amenity_name) FROM property_amenities WHERE property_id = p.property_id),
                         '[]'::json
                 ) AS amenities
             FROM properties p
                      LEFT JOIN landlord_public_profiles lpp ON lpp.user_id = p.landlord_user_id
             WHERE p.landlord_user_id = $1
             ORDER BY p.created_at DESC`,
            [user_id]
        );
        return res.json({ count: result.rowCount, properties: result.rows });
    } catch (err) {
        console.error("getMyProperties error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};
const VIEWING_SLOTS = {
    "Morning (9AM-12PM)": "10:00",
    "Afternoon (12PM-5PM)": "14:00",
};

export const submitViewingRequest = async (req, res) => {
    const { user_id } = req.user;
    const { property_id, preferred_date, preferred_time } = req.body;

    if (!property_id || !preferred_date || !preferred_time) {
        return res.status(400).json({ message: "Please choose a date and a time slot" });
    }
    const slotTime = VIEWING_SLOTS[preferred_time];
    if (!slotTime) {
        return res.status(400).json({ message: "Please choose a valid time slot" });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferred_date) || Number.isNaN(Date.parse(preferred_date))) {
        return res.status(400).json({ message: "Please choose a valid date" });
    }

    try {
        const dateCheck = await pool.query(
            "SELECT $1::date >= CURRENT_DATE AS not_past, $1::date <= CURRENT_DATE + 60 AS within_range",
            [preferred_date]
        );
        if (!dateCheck.rows[0].not_past) {
            return res.status(400).json({ message: "The viewing date can't be in the past" });
        }
        if (!dateCheck.rows[0].within_range) {
            return res.status(400).json({ message: "Viewings can be requested up to 60 days ahead" });
        }

        const property = await findListedProperty(property_id);
        if (!property) {
            return res.status(404).json({ message: "Property not found" });
        }
        if (!property.is_listed) {
            return res.status(409).json({ message: "This property is no longer available" });
        }

        const existing = await pool.query(
            `SELECT to_char(scheduled_date, 'FMDD Mon YYYY') AS day FROM viewings
             WHERE tenant_user_id = $1 AND property_id = $2 AND status IN ('scheduled', 'confirmed')`,
            [user_id, property_id]
        );
        if (existing.rowCount > 0) {
            return res.status(409).json({
                message: `You already have a viewing requested for ${existing.rows[0].day}`
            });
        }

        const result = await pool.query(
            `INSERT INTO viewings (tenant_user_id, landlord_user_id, property_id, scheduled_date, status)
             VALUES ($1, $2, $3, $4::date + $5::time, 'scheduled')
             RETURNING *`,
            [user_id, property.landlord_user_id, property_id, preferred_date, slotTime]
        );

        return res.status(201).json({ success: true, viewing: result.rows[0] });
    } catch (err) {
        console.error("submitViewingRequest error:", err);
        return res.status(500).json({ message: "Server error" });
    }
};



export const predictRent = async (req, res) => {
    const { beds, baths, area_sqft, city, location, property_type, furnishing, latitude, longitude } = req.body;

    const missing = [beds, baths, area_sqft].some(v => v === undefined || v === null || v === "");
    if (missing || !city || !location || !property_type || !furnishing) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    try {
        const mlServiceUrl = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";
        const response = await fetch(`${mlServiceUrl}/predict`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ beds, baths, area_sqft, city, location, property_type, furnishing, latitude, longitude })
        });

        if (response.status === 422) {
            const body = await response.json();
            const detail = typeof body.detail === "string" ? body.detail : "These property details can't be priced";
            return res.status(400).json({ message: detail });
        }
        if (!response.ok) {
            throw new Error("Prediction service error");
        }

        const prediction = await response.json();
        return res.json({ success: true, prediction });
    } catch (err) {
        console.error("predictRent error:", err);
        return res.status(500).json({ message: "Prediction service unavailable" });
    }
};

