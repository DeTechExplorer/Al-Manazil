"""Sense checks for a trained model. Run after train.py:

    python check_model.py

Exits with an error if any check fails.
"""
import sys

from predict import AREAS, PropertyFeatures, estimate

failures = []


def check(name, ok, detail=""):
    print(f"{'PASS' if ok else 'FAIL'}  {name}{'  ' + detail if detail else ''}")
    if not ok:
        failures.append(name)


def rent(city, location, beds=2, baths=2, area=1200, kind="apartment", furnishing="unfurnished", lat=None, lon=None):
    return estimate(PropertyFeatures(beds=beds, baths=baths, area_sqft=area, city=city, location=location,
                                     property_type=kind, furnishing=furnishing, latitude=lat, longitude=lon))


# Same 2-bed, 1,200 sqft flat in different emirates
dubai = rent("Dubai", "Dubai Marina")["predicted_mid"]
abu_dhabi = rent("Abu Dhabi", "Al Reem Island")["predicted_mid"]
sharjah = rent("Sharjah", "Al Taawun")["predicted_mid"]
ajman = rent("Ajman", "Al Nuaimiya")["predicted_mid"]
check("Dubai Marina > Al Reem Island > Al Taawun (Sharjah) > Al Nuaimiya (Ajman)", dubai > abu_dhabi > sharjah > ajman,
      f"{dubai:,} > {abu_dhabi:,} > {sharjah:,} > {ajman:,}")

small = rent("Dubai", "Business Bay", beds=1, baths=1, area=800)["predicted_mid"]
large = rent("Dubai", "Business Bay", beds=3, baths=3, area=1800)["predicted_mid"]
check("Bigger flat costs more", large > small, f"{small:,} -> {large:,}")

flat = rent("Dubai", "Dubai Hills Estate")["predicted_mid"]
villa = rent("Dubai", "Dubai Hills Estate", beds=4, baths=5, area=4000, kind="villa")["predicted_mid"]
check("4-bed villa costs more than 2-bed flat", villa > flat, f"{flat:,} vs {villa:,}")

furnished = rent("Dubai", "Dubai Marina", furnishing="furnished")["predicted_mid"]
check("Furnished costs at least as much as unfurnished", furnished >= dubai, f"{dubai:,} vs {furnished:,}")

studio = rent("Dubai", "Jumeirah Village Circle (JVC)", beds=0, baths=1, area=400, kind="studio")
check("Studios get an estimate", studio["predicted_mid"] > 0, f"{studio['predicted_mid']:,}")

r = rent("Abu Dhabi", "Khalifa City")
check("Range contains the estimate", r["predicted_min"] < r["predicted_mid"] < r["predicted_max"],
      f"{r['predicted_min']:,} - {r['predicted_mid']:,} - {r['predicted_max']:,}")

check("Busy area is normal confidence", rent("Dubai", "Downtown Dubai")["confidence"] == "normal")
check("Thin area is lower confidence", rent("Fujairah", "Dibba")["confidence"] == "lower")

unknown = rent("Dubai", "Somewhere New", lat=25.08, lon=55.14)
known = rent("Dubai", "Dubai Marina")
check("Unknown area: estimate, lower confidence, wider range",
      unknown["confidence"] == "lower" and
      (unknown["predicted_max"] - unknown["predicted_min"]) / unknown["predicted_mid"] >
      (known["predicted_max"] - known["predicted_min"]) / known["predicted_mid"],
      f"{unknown['predicted_min']:,} - {unknown['predicted_max']:,}")

check("Area names are not case sensitive", rent("dubai", "dubai marina")["predicted_mid"] == dubai)

for name, args in {"City without data": ("Riyadh", "Olaya"),
                   "Map position outside the UAE": ("Dubai", "Nowhere", 2, 2, 1200, "apartment", "unfurnished", 15.2, 43.4)}.items():
    try:
        rent(*args)
        check(f"{name} is rejected", False)
    except ValueError as e:
        check(f"{name} is rejected", True, str(e))

# Every neighbourhood offered in the app's Add Property form
FORM_AREAS = {
    "Dubai": ["Jumeirah Village Circle (JVC)", "Downtown Dubai", "Dubai Marina", "Business Bay", "Dubai Creek Harbour",
              "Palm Jumeirah", "Meydan City", "Dubai Hills Estate", "Jumeirah Beach Residence (JBR)", "Mohammed Bin Rashid City"],
    "Abu Dhabi": ["Al Reem Island", "Khalifa City", "Mohammed Bin Zayed City", "Al Raha Beach", "Yas Island", "Al Khalidiyah",
                  "Madinat Al Riyadh", "Saadiyat Island", "Corniche Area", "Al Shamkha"],
    "Sharjah": ["Muwailih Commercial", "Muwaileh", "Al Nahda (Sharjah)", "Al Taawun", "Aljada", "Al Majaz", "Al Khan",
                "Al Qasimia", "Abu Shagara", "Al Tai"],
    "Ajman": ["Al Nuaimiya", "Al Rawda", "Al Yasmeen", "Al Mowaihat", "Al Jurf", "Al Rashidiya", "Al Zahya", "Al Hamidiyah",
              "Al Sawan", "Corniche Ajman"],
    "Ras Al Khaimah": ["Al Hamra Village", "Al Marjan Island", "Mina Al Arab", "Al Seer", "Al Dhait", "Al Mairid", "Khuzam",
                       "Yasmin Village", "Aljazeera Al Hamra", "Al Nakheel"],
    "Fujairah": ["Al Faseel Area", "Hamad Bin Abdullah Road", "Fujairah Tower", "Merashid Area", "Fujairah Freezone",
                 "Al Dana Island", "Gurfah Area", "Mina Al Fajer", "Dibba"],
    "Umm Al Quwain": ["Al Maqtaa", "Al Salamah", "King Faisal Street", "Al Ramlah", "Al Rass", "Umm Al Quwain Marina",
                      "Al Qarayen", "Al Salam City"],
}
labels, no_data, unsafe = {}, [], []
for c, areas in FORM_AREAS.items():
    for a in areas:
        r = rent(c, a)
        labels.setdefault(r["confidence"], []).append(a)
        if (c.lower(), a.lower()) not in AREAS:
            no_data.append(f"{c}/{a}")
            if r["confidence"] != "lower":
                unsafe.append(a)
check("Every dropdown area gets an estimate; areas with no data are marked lower confidence", not unsafe, ", ".join(unsafe))
print(f"      {len(labels.get('normal', []))} normal confidence, {len(labels.get('lower', []))} lower; no data at all: {', '.join(no_data) or 'none'}")

print(f"\n{'All checks passed' if not failures else f'{len(failures)} check(s) failed'}")
sys.exit(1 if failures else 0)
