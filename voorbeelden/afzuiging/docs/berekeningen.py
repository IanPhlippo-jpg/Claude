"""Rekenblad van de afzuiging (versie 8.1): lucht, filter, vangst, geluid, elektriek, warmte en bevestiging.

Draai:  python -I voorbeelden/afzuiging/docs/berekeningen.py  -> schrijft docs/Berekeningen.md opnieuw.
Alle invoer staat bovenaan met de bron erbij. Aannames heten AANNAME en hebben een onder- en bovengrens; de uitkomst
wordt voor beide grenzen gegeven. Niets hier vervangt de metingen van docs/Vrijgave-en-meetplan.md.

Bronnen (fabrikant):
- Sanyo Denki, San Ace-catalogus C1111B002 ('21.9), p. 482-484: San Ace C225 9TS48P0H001 (tabel, curve, maten)
- Sanyo Denki, Cooling Fan Manual M0011876C (2024.6): pulssensor (open collector, 30 V / 5 mA), draadkleuren, koppel M4
- Mean Well, GST120A-SPEC (2025-03-28): GST120A48-P1M (rendement, overlast, deratingcurve, maten)
- Pololu, productpagina's D42V55F5 (#5571) en D42V55F24 (#5579): ingang, stroom, EN, beveiligingen
- Infineon, IRF5210PbF datasheet Rev. 2.1 (2026-07-24): RDS(on), VGS, RthJA
"""
import json
import math
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')  # python -I negeert PYTHONIOENCODING: de uitvoer bevat ζ en ³

RHO = 1.2  # kg/m³, lucht bij 20 °C
HIER = Path(__file__).resolve().parent
REGEL_H = HIER.parent / 'firmware' / 'include' / 'regel.h'
# de revisie uit revisie.mjs (één revisie in alle uitvoer)
_REV = re.search(r"REVISIE = \{ versie: '([^']+)', datum: '([^']+)' \}", (HIER.parent / 'revisie.mjs').read_text(encoding='utf-8'))
REVISIE_V, REVISIE_D = _REV.group(1), _REV.group(2)


def lees_regel(tekst=None):
    """de firmwaregrenzen rechtstreeks uit regel.h (geen kopie): wie daar een waarde wijzigt, laat dit rekenblad falen
    als ze niet meer klopt met het model"""
    t = tekst if tekst is not None else REGEL_H.read_text(encoding='utf-8')

    def lijst(naam):
        m = re.search(naam + r'\[3\]\s*=\s*\{([^}]*)\}', t)
        return [float(x.strip().rstrip('f')) for x in m.group(1).split(',')]

    def getal(naam):
        m = re.search(r'(?<![A-Za-z_])' + naam + r'\s*=\s*([0-9.]+)f?\s*[;,]', t)
        return float(m.group(1))
    return dict(volfactor=dict(zip([v / 100 for v in lijst('vervangStand')], lijst('vervangFactor'))),
                bescherm=getal('beschermVanaf') / 100, dagmax=getal('dagMaxPct') / 100, storing=getal('storingFactor'),
                lek=getal('lekFactor'), volgmarge=getal('volgMarge'), boost_herstel=getal('boostHerstel'))


FW = lees_regel()

# ---------------------------------------------------------------- invoer: ventilator
# San Ace C225, 9TS48P0H001 (Sanyo Denki, catalogus C1111B002 '21.9, p. 482-483), gemeten "when the optional inlet nozzle
# (109-1134) is mounted": 48 V (36 tot 72 V), PWM 25 kHz; bij 100 % PWM 2,08 A, 99,8 W, 2900 min-1, 22,7 m³/min (1362
# m³/h), 590 Pa, 70,5 dB(A) op 1 m voor de inlaat; bij 15 % PWM 0,24 A, 11,5 W, 1000 min-1, 7,85 m³/min, 68,5 Pa, 52,0
# dB(A); "models without specifications at 0% PWM duty cycle have zero fan speed at 0%". Het hoogste opgenomen vermogen
# ("maximum rated input") is 200 W. 1220 g, motor 4 x M4 op Ø58, "bolt length: 6 mm max.", aders AWG 20.
# De curve bij 100 % PWM komt uit de vectortekening van de catalogus (p. 483, de lijn zelf uit het PDF gelezen, niet
# van een beeld afgelezen): leesfout < 5 Pa. De curve bij 15 % (1000 min-1) volgt er met de ventilatorwetten uit (7,83
# m³/min en 70 Pa tegen 7,85 en 68,5 in de tabel): de wetten gelden over het hele bereik.
# 8.1: de instroomtuit heeft de vorm van de nozzle 109-1134 (keel Ø146, R7, 2 mm in het oog Ø153). De rest van de inbouw
# (de bak van 276 x 276 rond de waaier, 7,5 mm tot de voorwand, sleuven in de bodemplaat en de zijwanden) wijkt af van
# de proefopstelling van Sanyo: INBOUW = verlies van de ventilator door de inbouw (Q x (1 - d), p x (1 - d)²), AANNAME 0
# tot 20 % (geen bron; de proefkast van stap 0 en poort L1 meten het).
FAN = [(0, 590), (81, 569), (203, 560), (304, 545), (425, 519), (511, 500), (605, 466), (706, 430), (806, 394),
       (907, 345), (997, 294), (1096, 226), (1186, 162), (1278, 89), (1364, 0)]  # (m³/h, Pa) bij 100 % PWM, 2900 min-1
FAN_W, FAN_A, FAN_DBA, FAN_W_MAX = 99.8, 2.08, 70.5, 200.0
N_VOL, N_MIN, PWM_MIN = 2900.0, 1000.0, 15  # min-1 bij 100 % en bij 15 % PWM (de laagste PWM in de catalogus)
FAN_DBA_MIN = 52.0  # dB(A) bij 15 % PWM (1000 min-1)
# geluid tegen het toerental uit de twee catalogusregels: (70,5 - 52,0) / log10(2900 / 1000) = 40 log10 n
G_EXP = (FAN_DBA - FAN_DBA_MIN) / math.log10(N_VOL / N_MIN)
R_MIN = N_MIN / N_VOL  # 0,345: de laagste stand die de catalogus dekt (firmware: minPct 35)


FAN_ONZEKER = 20.0  # Pa: spreiding van de ventilator rond de cataloguscurve (±), AANNAME (geen tolerantie in de catalogus), in elk scenario van 3b
INBOUW = (0.0, 0.10, 0.20)  # AANNAME: inbouwverlies van de ventilator (deel van Q; p met het kwadraat)
_INB = [0.0]  # actief inbouwverlies (zie met_inbouw)


class met_inbouw:
    """with met_inbouw(0.1): alle werkpunten met 10 % inbouwverlies"""
    def __init__(self, d):
        self.d = d

    def __enter__(self):
        self.oud = _INB[0]
        _INB[0] = self.d

    def __exit__(self, *a):
        _INB[0] = self.oud


def fan_p(q, r=1.0, d=0.0):
    """statische druk bij debiet q (m³/h) en toerentalfractie r (wetten van de ventilator: Q ~ r, p ~ r²); d = verschuiving
    van de curve bij vol toerental (Pa), voor de afleesonzekerheid"""
    k = 1 - _INB[0]
    qq = q / r / k
    if qq >= FAN[-1][0]:
        return 0.0
    for (q0, p0), (q1, p1) in zip(FAN, FAN[1:]):
        if q0 <= qq <= q1:
            return max(0.0, k * k * r * r * (p0 + (p1 - p0) * (qq - q0) / (q1 - q0) + d))
    return k * k * r * r * (FAN[0][1] + d)


# ---------------------------------------------------------------- invoer: luchtweg (maten uit maak-afzuiging.mjs, 8.1)
A_OPENING = 0.275 * 0.275  # m², opening van het bovenframe onder de RVS-plaat (M.frame.opening: 2 x 137,5)
# Het open oppervlak komt uit het laserrapport (laser/rooster.loops, geschreven door logo/rooster.py): plaat 296 x 296.
# Boven de cassette telt het helemaal; de gaten erbuiten (boven de ledgoot en het klikkader) tellen voor de helft
# (AANNAME): hun lucht moet door de ruimte van 4 mm tussen de plaat en de cassette opzij naar het filter.
LASER = json.loads((HIER.parent / 'laser' / 'rooster.loops').read_text(encoding='utf-8'))['rapport']
A_ROOSTER_BOVEN = LASER['open_boven_filter_cm2'] * 1e-4  # m²
A_ROOSTER_BUITEN = (LASER['open_cm2'] - LASER['open_boven_filter_cm2']) * 1e-4  # m²
A_ROOSTER = A_ROOSTER_BOVEN + 0.5 * A_ROOSTER_BUITEN  # m², werkzaam open oppervlak
# filtercassette 214 x 220 met het nagelfilter 175 x 175 x 10 in een kom op een bodemrooster (M.filter.nagel: vakjes 18 x 18
# op steek 20): vrij front = filter x open fractie van het bodemrooster (de plooien verdelen de lucht erboven)
NAGEL = dict(b=175.0, h=10.0, vak=18.0, steek=20.0)
A_FILTER_VOL = (NAGEL['b'] / 1000) ** 2  # m², buitenmaat van het nagelfilter
A_FILTER = A_FILTER_VOL * (NAGEL['vak'] / NAGEL['steek']) ** 2  # m², vrij front boven het bodemrooster
A_INLAAT = math.pi * 0.073 ** 2  # m², keel Ø146 van de instroomtuit (M.inlaat.tuit.keel 73)
# 8.1: de uitblaas. De ventilator blaast in de bak van de romp (276 x 276 binnen); de lucht gaat naar buiten door
# (maak-afzuiging.mjs, bodemplaat() en romp()): 5 ringsleuven onder de waaier (M.kuip.ringen, 8 spaken van 6 mm, de spaak
# achteraan 15 mm voor de kabel), uitlaatsleuven van 4 mm op steek 8 in de bodemplaat buiten r 118 (x tot ±128, z van -138
# tot 102 rond de as) en 2 x 25 sleuven 4 x 46 in de zijwanden (M.ventilatie.y). Afgeronde hoeken R1,9 afgetrokken.
RINGEN_UIT = [(60, 64), (68, 72), (76, 80), (84, 88), (92, 96)]
A_UIT_RINGEN = sum(math.pi * (b * b - a * a) - (7 * 6 + 15) * (b - a) for a, b in RINGEN_UIT) * 1e-6


def _sleuven_bodem():
    """open oppervlak (m²) van de uitlaatsleuven in de bodemplaat, zoals bodemplaat() ze tekent"""
    xm, rc, tot, z = 284 / 2 - 4 - 10, 118.0, 0.0, -138.0
    while z <= 102 + 1e-6:
        h = math.sqrt(rc * rc - (abs(z) + 2) ** 2) if abs(z) + 2 < rc else 0.0
        stukken = [(-xm, -h), (h, xm)] if h > 0 else [(-xm, -5 - 3), (5 + 3, xm)]
        tot += sum(4 * (b - a) - (4 - math.pi) * 1.9 ** 2 for a, b in stukken if b - a >= 10)
        z += 8
    return tot * 1e-6


A_UIT_BODEM = _sleuven_bodem()
A_UIT_ZIJ = 2 * 25 * (4 * 46 - (4 - math.pi) * 1.9 ** 2) * 1e-6
A_UITBLAAS = A_UIT_RINGEN + A_UIT_BODEM + A_UIT_ZIJ  # m², vrije doorgang van de uitblaas


def zeta_plaat(f):
    """Idelchik, dunne geperforeerde plaat met scherpe randen; f = open fractie; ζ op de aanstroomsnelheid"""
    return (0.707 * (1 - f) ** 0.375 + 1 - f) ** 2 / f ** 2


# (naam, ζ, oppervlak waarop ζ betrokken is). AANNAME: de werkelijke ζ ligt tussen 0,7x en 1,5x deze waarden.
# vingerrooster in de instroomtuit (maak-afzuiging.mjs, instroomtuit() en M.inlaat.vinger): 20 ribben 1,6 mm langs Z op
# x = ±3,6, ±10,8 .. ±68,4 (steek 7,2, spleet 5,6), een dwarsrib langs X en drie ringen (r 24, 44 en 64) in de keel Ø146
# (tot r 73,5); de kruisingen tellen één keer. De ribben lopen van de onderkant van de tuit (2 mm in het oog) tot 10 mm
# boven de waaier: 12 mm hoog. Onder de ribben is het oog open tot de naaf van de waaier (vrij: AANNAME 40 mm).
VINGER = dict(rib=1.6, xs=[3.6 + 7.2 * k for k in range(10)], ringen=[24, 44, 64], r=73.5, h=12.0, spleet=7.2 - 1.6,
              rotor=-2.0, vrij=40.0)


def f_vinger():
    """open fractie van het oog met het vingerrooster (numeriek, raster van 0,1 mm)"""
    V, n, dicht, tot = VINGER, 0, 0, 0
    st = 0.1
    k = int(V['r'] / st)
    for i in range(-k, k + 1):
        x = i * st
        for j in range(-k, k + 1):
            z = j * st
            rr = math.hypot(x, z)
            if rr > V['r']:
                continue
            tot += 1
            rib = any(abs(abs(x) - xr) <= V['rib'] / 2 for xr in V['xs']) or abs(z) <= V['rib'] / 2 or                 any(abs(rr - rg) <= V['rib'] / 2 for rg in V['ringen'])
            dicht += rib
    return 1 - dicht / tot


F_ROOSTER, F_VINGER = A_ROOSTER / A_OPENING, f_vinger()
VERLIEZEN = [
    (f'RVS-rooster (f = {F_ROOSTER:.2f})'.replace('.', ','), zeta_plaat(F_ROOSTER), A_OPENING),
    (f'vingerrooster in de tuit (20 ribben 1,6 mm, een dwarsrib en drie ringen, f = {F_VINGER:.2f})'.replace('.', ','), zeta_plaat(F_VINGER), A_INLAAT),
    # de tuit heeft de vorm van de nozzle waarmee Sanyo de curve mat; 0,1 voor het verschil met het origineel
    ('instroomtuit (vorm Sanyo 109-1134, R7, keel Ø146; in de curve, rest)', 0.1, A_INLAAT),
    # uitstroom uit de bak door sleuven: ongeveer de uitstroomverliezen van een opening (1 / Cd² ≈ 2,5 bij Cd ≈ 0,63)
    ('uitblaas door de ring-, bodem- en zijsleuven (schatting, geen bron)', 2.5, A_UITBLAAS),
]
RUIM = (0.7, 1.5)


def dp_rest(q, k=1.0, dicht=0.0, rho=RHO):
    """de luchtweg zonder filter; dicht = deel van het open rooster dat afgedekt is (een hand), rho = luchtdichtheid"""
    v = q / 3600
    tot = 0.0
    for i, (_, z, a) in enumerate(VERLIEZEN):
        if i == 0 and dicht:
            z, a = zeta_plaat(F_ROOSTER * (1 - dicht)), A_OPENING
        tot += z * 0.5 * rho * (v / a) ** 2
    return k * tot


# ---------------------------------------------------------------- invoer: filters
# dp(v) = dp_ref * (v / v_ref) ** n, v = snelheid over het vrije front. n = 1 (vezelmedia, laminair) tenzij de fabrikant
# meer punten geeft. eind = aanbevolen einddrukval (vervangen), of 2 x schoon als die er niet is.
# GEKOZEN (Ian, 2026-12-10): een vervangfilter van een nagelafzuiger, 175 x 175 x 10, wit geplooid vlies. Het is een
# handelsfilter zonder merk en zonder datablad: er is GEEN drukval of vangst van een fabrikant. AANNAME: gerekend als een
# grofstofmat; ondergrens 34 Pa bij 1,5 m/s (G4-mat van 20 mm, Onninen/General Filter A40, zoals in 7.x), bovengrens 2 x
# zoveel (68 Pa bij 1,5 m/s: dun vlies, dicht geplooid). Het hele rekenblad rekent met de bovengrens; de ondergrens staat
# in de tabel van 3. Vol = 2 x schoon (geen fabrikantwaarde). Poort L1 meet de echte curve (Q-dp, schoon en vol).
GEKOZEN = 'NAGEL'
FILTERS = {
    'NAGEL': dict(naam='**gekozen:** nagelfilter 175 x 175 x 10, geplooid (bovengrens van de aanname)', dp_ref=68, v_ref=1.5,
                  n=1.0, eind=None, klasse='geen opgave (grofstof, AANNAME)', diepte=10),
    'NAGEL_L': dict(naam='nagelfilter 175 x 175 x 10 (ondergrens van de aanname)', dp_ref=34, v_ref=1.5,
                    n=1.0, eind=None, klasse='geen opgave (grofstof, AANNAME)', diepte=10),
    # ter vergelijking: een vlakke M5-mat (Nittmann V400S, 47 Pa bij 0,5 m/s) van 20 mm; past niet in de kom van 10 mm
    'M5': dict(naam='vlakke mat M5 (ePM10 50 %), 20 mm, Nittmann V400S (ter vergelijking, past niet in de kom)', dp_ref=47,
               v_ref=0.5, n=1.0, eind=None, klasse='ISO ePM10 50 % (M5)', diepte=20),
}

# ---------------------------------------------------------------- doelen
# Versie 7.4 (P2-3): een nagelfrees (20 000 tot 35 000 min-1) werpt stof weg: een actieve bron. ACGIH (Industrial
# Ventilation) en HSE HSG258 geven 0,5 tot 1,0 m/s voor stof dat zacht vrijkomt en 1,0 tot 2,5 m/s voor actieve bronnen.
# Doel: 1,0 m/s op 5 cm (WERKHOOGTE, af te dwingen met een lage polssteun of zijschotjes), en daarnaast 0,5 m/s op 10 cm.
# Het minimum is het grootste debiet van de twee. Dalla Valle geldt op de as en in stilstaande lucht: L2 meet met een
# draaiende frees en een deeltjesteller.
X_HAND = 0.05  # m, nagel boven het rooster: de werkhoogte (7.4)
V_VANG = 1.0  # m/s op X_HAND (actieve bron, ondergrens)
X_HAND2, V_VANG2 = 0.10, 0.5  # tweede eis (7.2)
Q_REF = 350.0  # m³/h, ontwerpdebiet met een schoon filter (8.1; minimum x 1,3), referentiepunt van de tabellen


def v_vang(q, x=X_HAND):
    """Dalla Valle, opening met flens (het blad): v = Q / (0,75 (10 x² + A))"""
    return (q / 3600) / (0.75 * (10 * x * x + A_OPENING))


def q_voor_vang(v=None, x=None):
    """debiet voor de vangst; zonder argumenten het grootste van de twee eisen (1,0 m/s op 5 cm en 0,5 m/s op 10 cm)"""
    if v is None:
        return max(q_voor_vang(V_VANG, X_HAND), q_voor_vang(V_VANG2, X_HAND2))
    return v * 0.75 * (10 * x * x + A_OPENING) * 3600


def werkpunt(dpf, r=1.0, k=1.0, d=0.0):
    """debiet waar de ventilatorcurve de systeemweerstand snijdt (bisectie)"""
    lo, hi = 0.0, FAN[-1][0] * r
    for _ in range(60):
        m = (lo + hi) / 2
        if fan_p(m, r, d) > dpf(m) + dp_rest(m, k):
            lo = m
        else:
            hi = m
    return lo


def r_voor(q, dpf, k=1.0):
    """toerentalfractie waarbij het systeem q haalt (None als 100 % niet volstaat)"""
    if werkpunt(dpf, 1.0, k) < q:
        return None
    lo, hi = 0.05, 1.0
    for _ in range(60):
        m = (lo + hi) / 2
        if werkpunt(dpf, m, k) < q:
            lo = m
        else:
            hi = m
    return hi


def filter_dp(f, belast=False):
    eind = f['eind'] or 2 * f['dp_ref']
    fac = eind / f['dp_ref'] if belast else 1.0
    a = f.get('a', A_FILTER)
    return lambda q: fac * f['dp_ref'] * ((q / 3600 / a) / f['v_ref']) ** f['n']


def db(r, afstand=1.0):
    """70,5 dB(A) op 1 m bij vol toerental (catalogus); ΔL = G_EXP log10(r) uit de twee catalogusregels (15 en 100 % PWM),
    vrije puntbron: -20 log10(afstand)"""
    return FAN_DBA + G_EXP * math.log10(r) - 20 * math.log10(afstand)


# ---------------------------------------------------------------- elektriek (8.1: 48 V, alles in het vak van de module)
U_DC = 48.0
# Mean Well GST120A-SPEC (2025-03-28), GST120A48-P1M: 48 V, 2,5 A, 120 W, rendement 90,5 % (P1M), overlast 105 tot 160 %
# (hiccup, herstelt vanzelf), overspanning 105 tot 135 % en oververhitting: uit tot de stekker opnieuw in gaat; derating bij
# 230 V AC: 100 % last tot 45 °C, lineair naar 50 % bij 70 °C (horizontaal); 167 x 67 x 35 mm; inschakelstroom 70 A koud
# bij 230 V AC; klasse I (C14).
ADAPTER = dict(naam='Mean Well GST120A48-P1M', w=120, a=2.5, eta=0.905)
ZEKERING = 3.15  # A traag: Bel Fuse 0697W3150-01 (TE5, 350 V AC / 72 V DC, I²t 66 A²s, IEC 60127-3 blad 4)
ZEK_TIJD = {1.5: '≥ 60 min', 2.1: '≤ 120 s', 2.75: '0,4 tot 10 s', 4: '0,15 tot 3 s', 10: '20 tot 150 ms'}  # smelttijd per x In (IEC 60127-3 blad 4)
ADAPTER_OVERLAST = (1.05, 1.60)  # Mean Well GST120A: overlast vanaf 105 tot 160 % van 120 W, dan hiccup (herstelt vanzelf)
# 5 V-verbruik (W). Gemiddeld: ESP-NOW 4 berichten per seconde, de radio luistert bijna altijd (ESP32-C3: RX 84 mA bij
# 3,3 V; de LDO op het bordje zit op 5 V, dus 5 V x stroom). Piek: zenden 802.11b, ESP32-C3 335 mA, ESP32-S3 340 mA
# (Espressif-datasheets, tabel 5-7), plus het scherm van de knop (AANNAME 0,1 A). De diode -R12 (1N5819) verliest 0,35 V.
# De 74AHCT125 (-K2) voor de leddata verbruikt minder dan 1 mW (niet geteld).
P_5V = dict(knop_esp32s3_scherm=1.2, module_esp32c3=5 * 0.090, sdp810=0.02, diode=0.35 * 0.090)  # W, gemiddeld
I_5V_PIEK = dict(knop=0.34 + 0.10, module=0.335, sdp810=0.004)  # A, piek
# Pololu D42V55F5 (#5571): ingang 5 tot 60 V, 5 V ±3 %, typisch 6 A bij 42 V in, rendement 80 tot 95 %; EN met 1 MΩ naar
# VIN (onder 0,5 V uit, boven 1 V aan); ompolings-, overstroom- en thermische beveiliging, zachte start.
BUCK_A = 6.0
ETA_BUCK = 0.80  # ondergrens van de productpagina (80 tot 95 %)
# Pololu D42V55F24 (#5579): ingang 24 tot 60 V, 24 V ±3 %, typisch 4 A bij 42 V in, rendement 90 tot 95 %; zelfde EN.
LED_A_MAX, ETA_LED = 4.0, 0.90
# ledstrip WS2811 24 V, 60 leds/m, ca. 0,95 m (-E1): geen merk en geen datablad (handelsstrip). AANNAME: 14,4 W/m (gangbare
# opgave van zulke strips) -> hoogstens 14 W wit op vol (schema blad 3: leds tot 0,3 A bij 24 V, 14 W). Boven 90 % zuigen
# begrenst de firmware de leds tot 50 % (LED_MAX_HOOG in module/main.cpp).
P_LED = 14.0
LED_HOOG = 0.5
P_IN_VAK = P_5V['module_esp32c3'] + P_5V['sdp810'] + P_5V['diode']  # W: de knop zit in het blad, niet in het vak
# vermogen van de ventilator tegen het toerental: a + b r³ door de twee catalogusregels (11,5 W bij 15 % PWM = 1000 min-1,
# 99,8 W bij 100 %); de vorm is een AANNAME (ventilatorwet plus vaste verliezen), de twee punten komen uit de catalogus
FAN_B3 = (FAN_W - 11.5) / (1 - R_MIN ** 3)
FAN_A0 = FAN_W - FAN_B3


def fan_w(r):
    return FAN_A0 + FAN_B3 * r ** 3


def ledgrens(r, led=1.0):
    """deel van het volle ledvermogen bij stand r: boven 90 % begrenst de firmware tot LED_HOOG (leds.h)"""
    return min(led, LED_HOOG) if r > 0.9 + 1e-9 else led
# boosttegoed in regel.h: 1 s boost kost boostHerstel s afkoelen, het tegoed begint na elke start op 0: hoogstens
# 1 / (1 + boostHerstel) van de tijd op 100 %, ook over herstarts heen
BOOST_DEEL = 1 / (1 + FW['boost_herstel'])


def firmware_factor(r, fw=None):
    """vervangfactor van de firmware bij stand r (lineair tussen de punten van regel.h, zoals factorBij())"""
    vf = (fw or FW)['volfactor']
    ks = sorted(vf)
    if r < ks[0] - 1e-9:
        return None
    for a, b in zip(ks, ks[1:]):
        if r <= b + 1e-9:
            return vf[a] + (vf[b] - vf[a]) * (r - a) / (b - a)
    return vf[ks[-1]]
RHO_CU = 0.0175  # Ω mm²/m bij 20 °C
KABELS = [  # (naam, doorsnede mm², lengte enkel m, stroom A)
    # 8.1: alles in het vak. Montagedraad 0,5 mm² voor 48 V en M (E14); de aders van de C225 zijn AWG 20 (0,52 mm², catalogus)
    # tot de tussenstekker -X12 (Molex Micro-Fit 3.0) in de goot van de bodemplaat; het DC-snoer van de adapter wordt
    # ingekort op -X1 (doorsnede niet in de spec: AANNAME 0,75 mm²)
    ('DC-snoer van de adapter tot -X1 (ingekort, 0,3 m)', 0.75, 0.3, ADAPTER['a']),
    ('montagedraad op de print, -Q2 en M naar -X12 (0,25 m)', 0.5, 0.25, FAN_A),
    ('aders van de ventilator (AWG 20, ca. 0,3 m tot -X12)', 0.52, 0.3, FAN_A),
    ('ledkabel -W4 naar -X13 (0,3 m), 24 V', 0.33, 0.3, P_LED / 24),
    ('USB-C vak -> knop, 5 V', 0.2, 1.0, 0.3),
]

# ---------------------------------------------------------------- warmte in het vak (8.1: geen voedingsbox meer)
# Het vak achter de ventilator (M.vak: z -142 tot -95, wanden 3 mm, deksel 2,5 mm met sleuven onder de adapter) met de
# adapter, de print (-T3, -T4, -Q2, -K1) en de drukmeter. Wanden die warmte kwijt kunnen: de achterwand en de stukken
# zijwand onder het blad (blad 34 mm: van -34 tot -122,5), het deksel en de voorwand naar de bak van de ventilator (daar
# stroomt de lucht van het filter langs). De sleuven in het deksel liggen allemaal onderaan: geen schoorsteen; ze tellen
# niet mee (ongunstig). AANNAME h = 5 tot 10 W/m²K (natuurlijke convectie + straling binnen in het vak).
VAK = dict(b=0.284, d=0.047, onder_blad=0.122 - 0.034 + 0.0005, voor=0.0935)
VAK_A_WAND = (VAK['b'] * VAK['onder_blad'] + 2 * VAK['d'] * VAK['onder_blad'] + VAK['b'] * VAK['d']
              + (VAK['b'] - 0.008) * VAK['voor'])  # m²
H_WAND = (5.0, 10.0)  # W/m²K, AANNAME natuurlijke convectie + straling
T_KAMER = 25.0  # °C
T_KAMER_MAX = 30.0  # °C, warmste salon waarvoor we rekenen (AANNAME)
T_PETG_MAX = 58.0  # °C lucht in het vak: PETG HDT 68 °C bij 0,45 MPa (datablad Prusament), 10 K marge (meetplan E1)
R_Q2, RTH_Q2 = 0.06, 62.0  # Ω, °C/W: Infineon IRF5210PbF, RDS(on) max bij VGS -10 V; RthJA zonder koellichaam


def adapter_tmax(last):
    """Mean Well GST120A (datablad, 230 V AC, horizontaal): 100 % last tot 45 °C, lineair naar 50 % bij 70 °C"""
    return 70.0 if last <= 0.5 else 45.0 + (1.0 - last) / 0.5 * 25.0


def box_dt(p, h):
    """ΔT van de lucht in het vak: alleen wandverlies h·A·ΔT (de sleuven in het deksel niet geteld)"""
    return p / (h * VAK_A_WAND)


# ---------------------------------------------------------------- bevestiging
# arm = afstand schroefas -> resultante van het rubbercontact; `zone` = binnen- en buitenrand van het deel van het rubber dat
# onder het blad ligt: de resultante ligt ergens daartussen, beide grenzen worden gerekend (knop: 7,5 tot 13,5 mm).
# 8.1: de moduleklauw komt rechtstreeks uit M in maak-afzuiging.mjs (M4, 7 breed, 6 dik, arm 16, rubber 3 mm van 9,5 tot 15,
# as op x 131,8). De klauw zwaait uit naar buiten (langs x): alleen het stuk van het rubber voorbij de rand van de uitsparing
# (286 / 2 = 143) raakt het blad: van 143 - 131,8 = 11,2 tot 15 mm, dus 3,8 mm van de 5,5.
MAAK = (HIER.parent / 'maak-afzuiging.mjs').read_text(encoding='utf-8')


def lees_m(blok):
    """het object `blok: { ... }` uit M (alleen getallen en geneste objecten van één niveau)"""
    m = re.search(r'\n  ' + blok + r': \{(.*?)\},? *(//[^\n]*)?\n', MAAK)
    return m.group(1)


def getal_m(tekst, sleutel):
    return float(re.search(r'(?<![A-Za-z_])' + sleutel + r':\s*(-?[0-9.]+)', tekst).group(1))


_K = lees_m('klauw')
_RUB = re.search(r'rubber:\s*\{\s*x:\s*\[([0-9.]+),\s*([0-9.]+)\],\s*h:\s*([0-9.]+)', _K)
_MOER = re.search(r'moer:\s*\{\s*s:\s*([0-9.]+),\s*m:\s*([0-9.]+)', _K)
KLAUW_M = dict(x=getal_m(_K, 'x'), naaf=getal_m(_K, 'naaf'), arm=getal_m(_K, 'arm'), b=getal_m(_K, 'breed'), h=getal_m(_K, 'dik'),
               rubber=(float(_RUB.group(1)), float(_RUB.group(2)), float(_RUB.group(3))), moer=(float(_MOER.group(1)), float(_MOER.group(2))),
               uitsparing=getal_m(lees_m('uitsparing'), 'b'))
assert (KLAUW_M['b'], KLAUW_M['h'], KLAUW_M['arm'], KLAUW_M['x']) == (7.0, 6.0, 16.0, 131.8), 'klauw uit maak-afzuiging.mjs veranderd: rekenblad nakijken'
_rand = KLAUW_M['uitsparing'] / 2 - KLAUW_M['x']  # mm van de as tot de rand van de uitsparing
_zone = (max(KLAUW_M['rubber'][0], _rand), KLAUW_M['rubber'][1])
GRIJP = _zone[1] - _zone[0]  # mm rubber onder het blad (8.1: 3,8)
KLAUW = dict(b=KLAUW_M['b'], h=KLAUW_M['h'], arm=sum(_zone) / 2, zone=_zone, moer_s=KLAUW_M['moer'][0],
             dak=KLAUW_M['h'] - KLAUW_M['moer'][1] - 0.2,  # boven de zeskantkamer (moer m + 0,2)
             spoed=0.7,  # M4 (ISO 261 grof)
             rubber=dict(t=KLAUW_M['rubber'][2], b=KLAUW_M['b'], l=GRIJP),  # alleen het deel onder het blad wordt ingedrukt
             rubber_l=KLAUW_M['rubber'][1] - KLAUW_M['rubber'][0])
KNOPKLAUW = dict(b=6.0, h=5.0, arm=10.5, zone=(7.5, 13.5), moer_s=7.0, dak=1.6, spoed=0.7, rubber=dict(t=3.0, b=6.0, l=6.0))
SLAG = 0.5  # montage: tot het rubber het blad raakt, dan een halve slag (180°)
T_MAX_KLAUW = 40.0  # °C onder het blad (AANNAME); PETG verliest tot 40 °C ongeveer 10 % stijfheid en sterkte: factor 0,9
# Prusament PETG (technisch datablad, ISO 527-1, geprint): vloeigrens 47 MPa liggend, 30 MPa over de lagen (Z), E 1,5 GPa.
# Kruip: geen gepubliceerde waarde voor PETG (ook niet bij Eastman); AANNAME blijvende spanning = 1/5 van de vloeigrens.
# De klauw ligt plat (de arm buigt in de laag); het dak boven de moer schuift af over de lagen: 0,5 x 30 MPa.
PETG = dict(sigma=47.0, sigma_z=30.0, tau=0.5 * 30.0, kruip=47.0 / 5)  # MPa
K_SCHROEF = 0.2
# rubberkussen op de arm (maak-afzuiging.mjs, M.klauw.rubber): neopreen Shore A 40 ± 5; 8.1: 3 mm, 5,5 x 7 mm (was 4 mm, 7,5 x 8).
# E uit de hardheid (Gent 1958): E = 0,0981 (56 + 7,62 S) / (0,1375 (254 - 2,54 S)) MPa; compressie met de vormfactor
# Sf = A / (omtrek x t): Ec = E (1 + 2 phi Sf²), phi = 0,85 bij Shore 40 (Gent/Lindley). Spoed M4: 0,7 mm per slag (8.1, was M5 met 0,8).
RUBBER = dict(shore=(35, 40, 45), t=KLAUW['rubber']['t'], b=KLAUW['rubber']['b'], l=KLAUW['rubber']['l'], phi=0.85)
E_PETG = 1500.0  # MPa, Prusament PETG (datablad)


def rubber_veer(shore, R=None):
    R = R or dict(t=RUBBER['t'], b=RUBBER['b'], l=RUBBER['l'])
    E = 0.0981 * (56 + 7.62336 * shore) / (0.137505 * (254 - 2.54 * shore))
    a, o = R['b'] * R['l'], 2 * (R['b'] + R['l'])
    sf = a / (o * R['t'])
    return E * (1 + 2 * RUBBER['phi'] * sf * sf) * a / R['t']  # N/mm


def klauw_slag(K, slagen=1.0, arm=None, warm=1.0):
    """kracht (N) per klauw na `slagen` slag voorbij het eerste contact: rubber en arm in serie, per hardheid (35/40/45),
    met de resultante van het contact op `arm` mm van de schroefas"""
    L = arm or K['arm']
    k_arm = warm * 3 * E_PETG * (K['b'] * K['h'] ** 3 / 12) / L ** 3
    return [slagen * K['spoed'] / (1 / rubber_veer(sh, K['rubber']) + 1 / k_arm) for sh in RUBBER['shore']]


def klauw(K, d, arm=None, warm=1.0):
    """F (N) waarbij de arm de kruipgrens haalt; σ = 6 F L / (b h²)"""
    L = arm or K['arm']
    f_kruip = warm * PETG['kruip'] * K['b'] * K['h'] ** 2 / (6 * L)
    f_dak = warm * PETG['tau'] * 6 * K['moer_s'] / math.sqrt(3) * K['dak']  # afschuiving van het dak rond de moer
    return f_kruip, f_dak, K_SCHROEF * f_kruip * d / 1000


def klauw_band(K):
    """kleinste marge kruipgrens / kracht over de contactzone (binnen- en buitenrand), Shore 35 tot 45, SLAG na contact,
    koud en warm (40 °C): (marge, kracht max, kruipgrens bij die arm)"""
    slechtst = None
    for arm in K['zone']:
        for warm in (1.0, 0.9):
            f = max(klauw_slag(K, SLAG, arm, warm))
            g = klauw(K, 5, arm, warm)[0]
            if slechtst is None or g / f < slechtst[0]:
                slechtst = (g / f, f, g)
    return slechtst



def sensor_dp(q, m=1.0, k=1.0):
    """wat de drukmeter ziet: rooster + filter (m x schoon); het meetpunt zit onder het filter"""
    v = q / 3600
    rooster = k * VERLIEZEN[0][1] * 0.5 * RHO * (v / VERLIEZEN[0][2]) ** 2
    return rooster + m * filter_dp(FILTERS[GEKOZEN])(q)


def plenum(hoogte=0.006 + 0.003 + 0.002):
    """verdeelruimte onder het filter: hoogte, ringdoorsnede bij de tuit, deel van het debiet dat er radiaal door moet en de
    bovengrens van het verlies (ζ = 0,5 op de ringsnelheid) bij 250 m³/h. 8.1: de steunrand staat 6 mm boven de
    instroomplaat, de foamband (4 mm) hoogstens tot 3 mm ingedrukt, de bodem van de kom 2 mm: 11 mm onder het filter"""
    ring = 2 * math.pi * 0.0742 * hoogte
    buiten = 1 - math.pi * 0.073 ** 2 / A_FILTER
    v250 = buiten * 250 / 3600 / ring
    return hoogte, ring, buiten, v250, 0.5 * 0.5 * RHO * v250 ** 2


def scenarios():
    """(k luchtweg, verdeelruimte, verschuiving ventilatorcurve, toerental t.o.v. de stand): 3 x 2 x 3 x 2 = 36"""
    boven = plenum()[4]
    return [(k, e, d, t) for k in (RUIM[0], 1.0, RUIM[1]) for e in (0.0, boven) for d in (-FAN_ONZEKER, 0.0, FAN_ONZEKER)
            for t in (1.0 - FW['volgmarge'], 1.0)]


def vervangfactor(r, k, extra=0.0, d=0.0, t=1.0):
    """bij welke verhouding sensordruk/schoon zakt het debiet op stand r tot het minimum voor de vangst?
    extra = verlies van de verdeelruimte bij 250 m³/h (kwadratisch; stroomafwaarts van het meetpunt); d = verschuiving
    van de ventilatorcurve; t = werkelijk toerental / stand (de bewaking laat tot volgMarge te laag toe). De schone
    referentie is op het juiste toerental gemeten (ijking), de grens op het lagere: zo is de grens het ongunstigst."""
    s, qmin = filter_dp(FILTERS[GEKOZEN]), q_voor_vang()
    pl = lambda q: extra * (q / 250) ** 2
    q0 = werkpunt(lambda q: s(q) + pl(q), r, k, d)
    if werkpunt(lambda q: s(q) + pl(q), r * t, k, d) < qmin:
        return q0, None
    lo, hi = 1.0, 50.0
    for _ in range(60):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if werkpunt(lambda q: m * s(q) + pl(q), r * t, k, d) > qmin else (lo, m)
    return q0, sensor_dp(qmin, lo, k) / sensor_dp(q0, 1.0, k)


def debiet_bij_melding(r, f, k, extra=0.0, d=0.0, t=1.0):
    """het debiet op het moment dat de firmware "filter vervangen" meldt (sensorverhouding f), in één scenario"""
    s = filter_dp(FILTERS[GEKOZEN])
    pl = lambda q: extra * (q / 250) ** 2
    ref = sensor_dp(werkpunt(lambda q: s(q) + pl(q), r, k, d), 1.0, k)
    lo, hi = 1.0, 50.0
    for _ in range(60):
        m = (lo + hi) / 2
        q = werkpunt(lambda q: m * s(q) + pl(q), r * t, k, d)
        lo, hi = (m, hi) if sensor_dp(q, m, k) / ref < f else (lo, m)
    return werkpunt(lambda q: lo * s(q) + pl(q), r * t, k, d)


def controle(fw):
    """fouten van de firmwaregrenzen tegen het model (leeg = goed). Regel: de melding komt met 10 % marge op de reserve,
    f_firmware <= 1 + 0,9 (g - 1), in elk van de 36 scenario's; elke stand vanaf beschermVanaf haalt het minimum schoon"""
    fout = []
    for r in STANDEN:
        if r < fw['bescherm'] - 1e-9:
            continue
        g = [vervangfactor(r, k, e, d, t)[1] for k, e, d, t in scenarios()]
        f = firmware_factor(r, fw)
        if f is None or any(x is None for x in g) or f > 1 + 0.9 * (min(g) - 1) + 1e-9:
            fout.append(r)
    return fout


STANDEN = (0.35, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1.0)


def melding_m(r, f, k=1.0, extra=0.0, d=0.0, t=1.0):
    """vervuilingsfactor m van het filter (dp vol / dp schoon bij hetzelfde debiet) op het moment van de melding"""
    s = filter_dp(FILTERS[GEKOZEN])
    pl = lambda q: extra * (q / 250) ** 2
    ref = sensor_dp(werkpunt(lambda q: s(q) + pl(q), r, k, d), 1.0, k)
    lo, hi = 1.0, 50.0
    for _ in range(60):
        m = (lo + hi) / 2
        q = werkpunt(lambda q: m * s(q) + pl(q), r * t, k, d)
        lo, hi = (m, hi) if sensor_dp(q, m, k) / ref < f else (lo, m)
    return lo


def vervangen_en_geluid():
    sc, qmin = scenarios(), q_voor_vang()
    L = ['### 3b. Onderhoudseindpunt: de melding "filter vervangen" per stand', '',
         '**Het eindpunt is de melding van de firmware** (het nagelfilter heeft geen einddrukval van een fabrikant): het filter '
         f'gaat eruit zodra de knop "filter vervangen" toont. Tot dat moment moet elke beschermende stand het minimum ({f0(qmin)} m³/h) '
         'halen. De drukmeter ziet rooster + filter. Per stand 36 scenario\'s: luchtweg 0,7x / 1x / 1,5x, verdeelruimte zonder '
         f'en met de bovengrens (3c), ventilatorcurve −{f0(FAN_ONZEKER)} / 0 / +{f0(FAN_ONZEKER)} Pa (spreiding, AANNAME) en een '
         f'toerental tot {f0(FW["volgmarge"] * 100)} % te laag (meer laat de bewaking niet toe: daarboven meldt ze "toerental"). '
         'De firmware meldt met 10 % marge op de reserve: f ≤ 1 + 0,9 (g − 1), met g de ongunstigste grens. f komt '
         'rechtstreeks uit `regel.h` (vervangStand, vervangFactor, beschermVanaf). Gerekend met de bovengrens van de drukval van '
         'het nagelfilter; met de ondergrens ligt g op elke stand hoger (meer reserve), dus deze grenzen zijn de strengste.', '',
         rij('stand (toerental)', 'schoon debiet (m³/h)', 'grens g (x schone sensordruk)', 'firmware f (regel.h)',
             'debiet bij de melding, ongunstigst (m³/h)', 'oordeel'),
         rij('---:', '---:', '---:', '---:', '---:', '---')]
    for r in STANDEN:
        res = [vervangfactor(r, k, e, d, t) for k, e, d, t in sc]
        q0s = f'{f0(min(q for q, _ in res))}–{f0(max(q for q, _ in res))}'
        grens = [g for _, g in res]
        fw = firmware_factor(r)
        gtxt = '— (haalt het minimum niet)' if any(g is None for g in grens) else f2(min(grens))
        if r < FW['bescherm'] - 1e-9:
            L.append(rij(f'{r * 100:.0f} %', q0s, gtxt, 'lage stand', '—', '"lage stand": geen bescherming beloofd, geen filteroordeel'))
            continue
        qm = min(debiet_bij_melding(r, fw, k, e, d, t) for k, e, d, t in sc)
        ok = qm >= qmin - 0.5 and fw <= 1 + 0.9 * (min(grens) - 1) + 1e-9
        L.append(rij(f'{r * 100:.0f} %' + (' (boost)' if r == 1 else ''), q0s, gtxt, f2(fw), f0(qm),
                     'melding op tijd' if ok else '**TE LAAT**'))
    fout = controle(FW)
    assert not fout, f'vervangfactoren of beschermVanaf in regel.h kloppen niet met het model: {fout}'
    # mutatieproef: een kopie van regel.h met factoren 9/9/9 moet afgekeurd worden
    mut = re.sub(r'(vervangFactor\[3\]\s*=\s*)\{[^}]*\}', r'\g<1>{9.0f, 9.0f, 9.0f}', REGEL_H.read_text(encoding='utf-8'))
    assert controle(lees_regel(mut)), 'mutatieproef: factoren 9/9/9 in regel.h worden niet afgekeurd'
    L += ['', f'Onder {f0(FW["bescherm"] * 100)} % meldt de firmware "lage stand" (geen bescherming beloofd). '
          f'**{f0(FW["bescherm"] * 100)} % is de laagste beschermende stand volgens het model, zonder inbouwverlies: berekend, nog niet gemeten** '
          '(3g; `beschermVanaf` in regel.h wordt na poort L1 opnieuw vastgelegd). 70 % haalt het minimum schoon wel, maar met de '
          'volle band blijft er bijna geen reserve met marge over (g dicht bij 1: elke kleine schommeling zou "filter vervangen" geven). '
          f'**Dagstand: {f0(FW["bescherm"] * 100)} tot 80 %**: op {f0(FW["bescherm"] * 100)} % is het {f1(-G_EXP * math.log10(FW["bescherm"] / 0.8))} dB stiller, op 80 % gaat een filter langer mee.', '',
          '**Koppeling met de firmware:** dit script leest `regel.h` zelf en stopt (exit ≠ 0) als een waarde daar niet meer '
          'klopt. Telkens het draait, keurt het ook een kopie van `regel.h` met de factoren 9/9/9 (mutatieproef): die moet '
          'afgekeurd worden, anders stopt het eveneens.', '']
    L += ['**Hoe lang gaat een filter mee?** Bij de melding mag de drukval van het filter stijgen tot (gewoon scenario); m = drukval '
          'vol / schoon bij hetzelfde debiet (een maat voor de belading):', '',
          rij('stand', 'filter schoon (Pa)', 'filter bij de melding (Pa)', 'stijging (Pa)', 'm bij de melding'),
          rij('---:', '---:', '---:', '---:', '---:')]
    s = filter_dp(FILTERS[GEKOZEN])
    for r in (FW['bescherm'], 0.8, 0.9, 1.0):
        q0 = werkpunt(s, r)
        m = melding_m(r, firmware_factor(r))
        qm = werkpunt(lambda q: m * s(q), r)
        a, b = s(q0), m * s(qm)
        L.append(rij(f'{r * 100:.0f} %', f0(a), f0(b), f0(b - a), f2(m)))
    L += ['', f'Wie op {f0(FW["bescherm"] * 100)} % werkt, vervangt het filter dus vroeg; op 90 % gaat hetzelfde filter langer mee, maar is '
          f'het luider ({f1(G_EXP * math.log10(0.9 / 0.8))} dB tegenover 80 %). Een nagelfilter kost ongeveer € 6; de knop toont de drukreserve, '
          'zodat je ziet wanneer het zover is. De melding komt pas als de druk 5 minuten lang boven de grens bleef (het minimum '
          'over het venster, 3e), en blijft dan staan tot een nieuw filter geijkt is.', '']
    hoogte, ring, buiten, v250, boven = plenum()
    met = lambda q: s(q) + boven * (q / 250) ** 2
    L += ['### 3c. Verdeelruimte tussen filter en instroomplaat', '',
          f'Tussen de onderkant van het nagelfilter en de instroomplaat zit {f1(hoogte * 1000)} mm (steunrand 6 mm boven de plaat, de '
          'foamband van 4 mm hoogstens tot 3 mm ingedrukt, de bodem van de kom 2 mm). Als het filter overal even veel lucht doorlaat, '
          f'moet {f0(buiten * 100)} % van het debiet radiaal naar de tuit (keel Ø146): door een ring van {f0(ring * 1e6)} mm² is dat bij '
          f'250 m³/h {f1(v250)} m/s. In werkelijkheid gaat meer lucht door het midden van het filter (boven de tuit), waar de weg het '
          'kortst is: het filter wordt niet gelijk benut, en de dynamische druk in de ring is **geen** verlies dat zomaar bij de rest '
          'opgeteld mag worden. Daarom twee scenario\'s (geen bewezen grenzen): verwaarloosbaar (gelijke benutting) en ζ = 0,5 op de '
          f'ringsnelheid ({f0(boven)} Pa bij 250 m³/h, kwadratisch met het debiet). Beide zitten in de 36 scenario\'s van 3b. Het '
          'vingerrooster zit in de keel van de tuit (onder de plaat): boven de plaat is de ruimte vrij. De proefkast (stap 0) '
          'beslist of het zo werkt.', '',
          rij('stand', 'debiet zonder (m³/h)', 'debiet met ζ = 0,5 (m³/h)', 'v op 5 cm met ζ = 0,5 (m/s)', 'boven het minimum?'),
          rij('---:', '---:', '---:', '---:', '---')]
    for r in (0.6, 0.7, 0.75, 0.8, 1.0):
        q0, q1 = werkpunt(s, r), werkpunt(met, r)
        L.append(rij(f'{r * 100:.0f} %', f0(q0), f0(q1), f2(v_vang(q1, 0.05)), 'ja' if q1 >= qmin else '**nee**'))
    fg = FILTERS[GEKOZEN]
    L += ['', f'Het nagelfilter is een geschat filter (geen fabrikantcurve): {f0(fg["dp_ref"])} Pa bij {f1(fg["v_ref"])} m/s over het vrije front '
          f'({f0(A_FILTER * 1e4)} cm²: 175 x 175 boven het bodemrooster met vakjes 18 op steek 20), dus {f0(s(Q_REF))} Pa bij {f0(Q_REF)} m³/h '
          '(bovengrens van de aanname). Ligt de echte weerstand lager, dan is er meer debiet en meer reserve; poort L1 meet het (Q–Δp '
          'bij elke stand, schoon en bij de melding).', '']
    # een geplooid filter is bij hoge frontsnelheid deels kwadratisch: n = 1,3 als tweede scenario (zelfde punt bij Q_REF)
    s13 = lambda q: s(Q_REF) * (q / Q_REF) ** 1.3
    L += [f'**Filter deels kwadratisch:** met n = 1,3 in plaats van 1 (zelfde drukval bij {f0(Q_REF)} m³/h) is de weerstand eronder '
          'lager en erboven hoger:', '',
          rij('stand', 'debiet n = 1 (m³/h)', 'debiet n = 1,3 (m³/h)'), rij('---:', '---:', '---:')]
    for r in (0.75, 0.8, 1.0):
        L.append(rij(f'{r * 100:.0f} %', f0(werkpunt(s, r)), f0(werkpunt(s13, r))))
    L += ['', 'Het verschil blijft binnen de band van de luchtweg (0,7x tot 1,5x); L1 meet de echte exponent.', '']
    # 3g: inbouwverlies van de ventilator
    L += ['### 3g. Inbouwverlies van de ventilator', '',
          'De curve van Sanyo geldt met de nozzle 109-1134 in een vrije opstelling. De instroom heeft die vorm (tuit R7, keel '
          'Ø146, 2 mm in het oog), maar de waaier blaast in de bak van de romp (7,5 mm tot de voorwand, de bodemplaat 3 mm onder de '
          'waaier) en door sleuven: dat kost de ventilator debiet en druk. Geen bron geeft hoeveel: AANNAME 0, 10 en 20 % '
          '(Q x (1 − d), p x (1 − d)²). Per stand het debiet schoon en bij de melding "filter vervangen" (gewoon scenario, '
          'firmwarefactor uit regel.h):', '',
          rij('stand', *[f'schoon / bij de melding, {f0(d * 100)} % (m³/h)' for d in INBOUW], 'haalt het minimum'),
          rij('---:', *['---:' for _ in INBOUW], '---')]
    laagste = {}
    for r in (0.75, 0.8, 0.85, 0.9, 1.0):
        cel, ok = [], []
        for d in INBOUW:
            with met_inbouw(d):
                q0 = werkpunt(s, r)
                qm = debiet_bij_melding(r, firmware_factor(r), 1.0)
            cel.append(f'{f0(q0)} / {f0(qm)}')
            ok.append(qm >= qmin - 0.5)
            if qm >= qmin - 0.5 and d not in laagste:
                laagste[d] = r
        L.append(rij(f'{r * 100:.0f} %', *cel, ', '.join(f'{f0(d * 100)} %: {"ja" if o else "nee"}' for d, o in zip(INBOUW, ok))))
    L += ['', '**Gevolg:** de laagste stand die tot de melding het minimum haalt is ' + ', '.join(
        f'{f0(laagste[d] * 100)} % bij {f0(d * 100)} % inbouwverlies' if d in laagste else f'geen stand bij {f0(d * 100)} %' for d in INBOUW)
        + f'. De belofte "{f0(FW["bescherm"] * 100)} % vangt het stof" is dus **berekend, niet gemeten**. Stap 0 van het meetplan '
        '(proefkast met de echte romp, bodemplaat, instroomplaat en tuit) en poort L1 meten het werkelijke werkpunt; daarna worden '
        '`beschermVanaf` en de vervangfactoren in regel.h opnieuw vastgelegd. De band 0,7x tot 1,5x op de luchtweg verandert de '
        'curve van de ventilator niet en dekt dit dus niet.', '']
    # geluid
    G_BUDGET = 1.5  # dB: rooster, kast en galm bovenop de vrije puntbron (projectkeuze; poort G1 meet het)
    G_BUDGET_MAX = 6.0  # dB: eerlijke bovengrens (rooster vlak voor de instroom, sleuven dicht bij de schoepen: toon op de
    # schoepfrequentie, starre opstelling op de bodemplaat), AANNAME
    DOEL = 72.0
    r_doel = 10 ** ((DOEL - G_BUDGET - FAN_DBA + 20 * math.log10(0.5)) / G_EXP)
    L += ['### 3d. Geluid bij het dagwerkpunt', '',
          'Werkpunt: de medewerker zit tegenover de klant, het oor op ± 0,5 m van het rooster. Model: vrije puntbron '
          f'({f1(FAN_DBA)} dB(A) op 1 m bij vol toerental volgens de catalogus, ΔL = {f0(G_EXP)} log10 n uit de catalogusregels bij 15 en '
          f'100 % PWM), plus een budget van {f1(G_BUDGET)} dB voor rooster, kast en galm.', '',
          rij('stand', 'debiet (m³/h)', 'dB(A) op 1 m', 'dB(A) op 0,5 m (model)', 'op 0,5 m met budget', f'op 0,5 m, bovengrens (+{f0(G_BUDGET_MAX)} dB)'), rij('---:', '---:', '---:', '---:', '---:', '---:')]
    for r in (R_MIN, 0.6, FW['bescherm'], 0.8, 0.9, 1.0):
        L.append(rij(f'{r * 100:.0f} %' + (' (boost)' if r == 1 else ''), f0(werkpunt(s, r)), f1(db(r)), f1(db(r, 0.5)), f1(db(r, 0.5) + G_BUDGET), f1(db(r, 0.5) + G_BUDGET_MAX)))
    dag = db(FW['dagmax'], 0.5) + G_BUDGET
    L += ['', f'**Comfortdoel (projectkeuze, geen norm): ≤ {f0(DOEL)} dB(A) op de oorpositie**, budget inbegrepen. Met de C225 haalt de '
          f'dagstand van {f0(FW["dagmax"] * 100)} % dat **niet** (model {f1(db(FW["dagmax"], 0.5))} + {f1(G_BUDGET)} = {f1(dag)} dB(A)); het doel '
          f'geldt tot ongeveer {f0(r_doel * 100)} % toerental, en dat is onder de laagste beschermende stand ({f0(FW["bescherm"] * 100)} %: '
          f'{f1(db(FW["bescherm"], 0.5) + G_BUDGET)} dB(A)). Vangst en comfort botsen dus: **keuze voor Ian** na G1 (het doel verhogen, '
          'of op de laagste beschermende stand werken). Gehoorgrenzen voor werknemers (vanaf 80 dB(A) over 8 uur) liggen hoger; '
          'het doel gaat over comfort.', '',
          f'**Eerlijk:** {f0(db(FW["bescherm"], 0.5) + G_BUDGET)} tot {f0(db(FW["dagmax"], 0.5) + G_BUDGET_MAX)} dB(A) op oorhoogte is **niet stil**: '
          'bij 70 dB(A) achtergrond praat je op 0,6 m met stemverheffing. Ligt de gemeten waarde op de werkplek boven '
          '70 dB(A), dan moet de handleiding de gemeten emissiewaarde vermelden (Machinerichtlijn 2006/42/EG bijlage I, 1.7.4.2 u; '
          'verordening (EU) 2023/1230 bijlage III, 1.7.4.2); eronder "niet meer dan 70 dB(A)". Stiller kan door dichter bij de bron te '
          'vangen (werkhoogte 5 cm, 1) in plaats van harder te draaien. Poort G1 meet het, ook in tertsbanden (toon), eerst op de '
          'proefopstelling (meetplan, stap 0).', '']
    # ---- eigenfrequenties van de ventilator op zijn bevestiging
    L += eigenfrequenties()
    return L
# ---------------------------------------------------------------- eigenfrequenties (P2-2)
M_FAN = 1.22  # kg (catalogus Sanyo Denki: 1220 g)
F_WERK = (0.35 * N_VOL / 60, N_VOL / 60)  # Hz: draaifrequentie van 35 tot 100 % (17 tot 48 Hz)
F_GRENS = math.sqrt(2) * F_WERK[1]  # Hz: alle eigenfrequenties hierboven (de onbalans wordt dan niet versterkt)
FAN_GATEN_R = 0.029 / math.sqrt(2)  # m: de 4 bevestigingsgaten op Ø58 onder 45°: ±20,5 mm in x en z
A_ZW = (0.030, 0.050)  # m: hoogte van het zwaartepunt boven het bevestigingsvlak, AANNAME (motor onderaan, waaier 99 hoog)
I_CM = M_FAN * (3 * 0.1125 ** 2 + 0.099 ** 2) / 12  # kg m² om een liggende as door het zwaartepunt, AANNAME (cilinder Ø225 x 99)


def e_shore(shore):
    """Gent (1958): E (MPa) uit de Shore A-hardheid"""
    return 0.0981 * (56 + 7.62336 * shore) / (0.137505 * (254 - 2.54 * shore))


def buffer_veren(d, h, shore, phi=0.85):
    """cilindrische rubberbuffer (mm, Shore A): veer axiaal en dwars (N/mm). Axiaal: E (1 + 2 phi S²) A / h met S = d / 4h;
    dwars: afschuiving G A / h in serie met buiging (beide einden ingeklemd) h³ / (12 E I)"""
    E = e_shore(shore)
    G = E / 3
    A, I = math.pi * d * d / 4, math.pi * d ** 4 / 64
    S = d / (4 * h)
    k_ax = E * (1 + 2 * phi * S * S) * A / h
    k_dw = 1 / (h / (G * A) + h ** 3 / (12 * E * I))
    return k_ax, k_dw


def modi(k_ax, k_dw, k_rot=None, a=0.03):
    """4 steunpunten (N/m) onder de ventilator: verticaal, en de gekoppelde dwars-kantelmodi (u in het zwaartepunt, theta).
    k_rot = kantelstijfheid (N m/rad); zonder: uit de 4 axiale veren op ±20,5 mm"""
    kv = 4 * k_ax
    kt = k_rot if k_rot is not None else 4 * k_ax * FAN_GATEN_R ** 2
    kx = 4 * k_dw
    # K = [[kx, kx a], [kx a, kt + kx a²]], M = diag(m, I_cm)
    a11, a12, a22 = kx, kx * a, kt + kx * a * a
    m1, m2 = M_FAN, I_CM
    b = a11 / m1 + a22 / m2
    c = (a11 * a22 - a12 * a12) / (m1 * m2)
    l1 = (b - math.sqrt(max(b * b - 4 * c, 0))) / 2
    l2 = (b + math.sqrt(max(b * b - 4 * c, 0))) / 2
    f = lambda lam: math.sqrt(lam) / (2 * math.pi)
    return f(kv / M_FAN), f(l1), f(l2)


def bodemplaat_star(vast=1.0, E=1500.0):
    """8.1: de ventilator staat star in de kom van de bodemplaat (4 x M4 van onderen). Tussen de kom (kap tot r 55,5) en de
    rest van de plaat zitten de 5 ringsleuven (r 60 tot 96): daar houden alleen de 8 spaken (6 x 4 in de plaat) de kom,
    7 ervan met een rib 5 breed en 4,6 hoog erop (tot 3 mm onder de waaier), de spaak achteraan 15 breed zonder rib (kabel).
    Elke spaak als balk ingeklemd-geleid over de ringzone (55,5 tot 96: 40,5 mm), 12 E I / L³. Daarbuiten de plaat (4 mm, de
    helft weggesneden door de uitlaatsleuven) tot de 6 bussen in de wanden: radiale stroken over 44 mm, samen 300 mm breed.
    vast = inklemming van de uiteinden (AANNAME 0,5 tot 1). Geeft k verticaal (N/m) en kantelstijfheid (N m/rad)."""
    # T-doorsnede spaak + rib: flens 6 x 4, lijf 5 x 4,6
    a1, y1, a2, y2 = 6 * 4, 2.0, 5 * 4.6, 4 + 2.3
    yc = (a1 * y1 + a2 * y2) / (a1 + a2)
    i_t = 6 * 4 ** 3 / 12 + a1 * (y1 - yc) ** 2 + 5 * 4.6 ** 3 / 12 + a2 * (y2 - yc) ** 2  # mm⁴
    i_kabel = 15 * 4 ** 3 / 12
    L1 = 96 - 55.5
    k_sp = vast * 12 * E * i_t / L1 ** 3  # N/mm per spaak met rib
    k_spaken = 7 * k_sp + vast * 12 * E * i_kabel / L1 ** 3
    L2, b2 = 44.0, 300.0
    k_buiten = vast * 12 * E * (b2 * 4 ** 3 / 12) / L2 ** 3
    kv = 1 / (1 / k_spaken + 1 / k_buiten)  # N/mm, in serie
    # kantelen: de spaken op r 55,5 (som sin² over 8 = 4), de buitenplaat op r ~ 118 (de helft draagt)
    kt_sp = 4 * k_sp * 55.5 ** 2  # N mm/rad
    kt_bu = 0.5 * k_buiten * 118 ** 2
    kt = 1 / (1 / kt_sp + 1 / kt_bu)
    return kv * 1e3, kt * 1e-3


def eigenfrequenties():
    L = ['### 3h. Eigenfrequenties van de ventilator op zijn bevestiging', '',
         f'Het werkgebied is {f0(F_WERK[0])} tot {f0(F_WERK[1])} Hz (35 tot 100 %, 2900 min-1). Een eigenfrequentie in dat gebied versterkt de '
         f'onbalans (en kan de waaier tegen de tuit doen aanlopen, 6b); we willen elke eigenfrequentie boven √2 x {f0(F_WERK[1])} = '
         f'{f0(F_GRENS)} Hz. Model: de ventilator ({f0(M_FAN * 1000)} g, catalogus) als star lichaam; zwaartepunt {f0(A_ZW[0] * 1000)} tot '
         f'{f0(A_ZW[1] * 1000)} mm boven het steunvlak (AANNAME), traagheid om een liggende as {f1(I_CM * 1e4)} x 10⁻⁴ kg m² (cilinder Ø225 x 99, '
         'AANNAME). Rubber: E uit de Shore-hardheid (Gent), G = E / 3; dwars: afschuiving in serie met buiging.', '',
         rij('bevestiging', 'axiaal (Hz)', 'dwars en kantelen, laagste (Hz)', 'tweede (Hz)', f'alle boven {f0(F_GRENS)} Hz?'),
         rij('---', '---:', '---:', '---:', '---')]
    kandidaten = [('rubberbuffer Ø15 x 10 M4, NR 55 Shore A (7.2 en 7.3; axiaal 80 N/mm volgens Halder)', 15, 10, 55),
                  ('rubberbuffer Ø15 x 8 M4, Shore A 70 (de stijfste M4-buffer die we vonden)', 15, 8, 70)]
    for naam, d, h, sh in kandidaten:
        ka, kd = buffer_veren(d, h, sh)
        if sh == 55:
            ka = 80.0  # Halder: ca. 80 N/mm
        lo = [modi(ka * 1e3, kd * 1e3, a=a) for a in A_ZW]
        fa, f1_, f2_ = lo[0][0], min(x[1] for x in lo), min(x[2] for x in lo)
        L.append(rij(naam, f0(fa), f0(f1_), f0(f2_), 'ja' if min(fa, f1_) > F_GRENS else '**nee**: in of vlak bij het werkgebied'))
    k_dw = 4 * 3 * 1500 * (math.pi * 12 ** 4 / 64) / 4 ** 3 * 1e3  # N/m: dwars stijf (de kom van 1 mm en de vlakke plaat, AANNAME groot)
    band = []
    for vast in (0.5, 1.0):
        kv, kt = bodemplaat_star(vast)
        st = [modi(kv / 4, k_dw / 4, k_rot=kt, a=a) for a in A_ZW]
        fa, f1_, f2_ = st[0][0], min(x[1] for x in st), min(x[2] for x in st)
        band.append((fa, f1_))
        L.append(rij(f'**8.1: star in de kom van de bodemplaat (8 spaken, 7 ribben), inklemming {f1(vast)}**', f0(fa), f0(f1_), f0(f2_),
                     'ja' if min(fa, f1_) > F_GRENS else '**nee**: in of vlak bij het werkgebied'))
    laagst = min(min(x) for x in band)
    L += ['', '**Gevolg:** elke rubberbuffer met M4-draad (de motor heeft 4 x M4) heeft dwars en kantelend een eigenfrequentie in of '
          'vlak bij het werkgebied; daarom staat de ventilator star. In 8.1 staat hij in een kom van de bodemplaat, en die plaat is '
          'tussen de motor en de wanden sterk uitgesneden (ringsleuven onder de waaier, uitlaatsleuven rondom). Het eenvoudige model '
          f'hierboven (balken, inklemming 0,5 tot 1: AANNAME) geeft een laagste eigenfrequentie van ongeveer {f0(laagst)} Hz: '
          + ('boven de grens. ' if laagst > F_GRENS else f'**onder de grens van {f0(F_GRENS)} Hz, in of vlak boven het werkgebied: niet aangetoond (open punt)**. ')
          + 'Poort G1 doet een oploop van 35 tot 100 % met een versnellingsmeter op de bodemplaat en op het blad: geen resonantie in '
          'het werkgebied, geen aanlopen. Helpt dat niet, dan een stijvere bodemplaat (hogere ribben tot onder de waaier, minder '
          'ringsleuven of een dikkere plaat): **keuze voor Ian** na G1.', '',
          '**Geluidsdemping in de uitblaas:** tussen de waaier en de wanden van de bak is 7,5 mm aan de voorkant: daar past geen '
          'akoestisch schuim. Blijkt G1 te luid, dan is schuim op de binnenkant van de zijwanden (buiten de sleuven) de volgende stap.', '']
    return L


# ---------------------------------------------------------------- vingerrooster: rasterberekening (balkrooster)
def vingerrooster_fe(ringen=None, F=10.0, E=1200.0, nu=0.4, stap=2.0):
    """balkrooster (grillage) van het vingerrooster in het oog: ribben langs Z, de dwarsrib langs X en de ringen als
    korte rechte stukjes. Per knoop doorbuiging w en twee hoeken; buiging EI en wringing GJ per element. De uiteinden
    van de ribben op de rand van het oog zijn scharnieren (w = 0, hoeken vrij: ongunstiger dan ingeklemd). De last F
    staat om de beurt op elke knoop (om de ~2 mm); uitkomst: de grootste doorbuiging onder de last (mm).
    E = 1200 MPa: Prusament PETG 1500 MPa, -20 % voor warmte (40 °C) en printrichting (AANNAME)."""
    import numpy as np
    V = VINGER
    ringen = V['ringen'] if ringen is None else ringen
    R, b = V['r'], V['rib']
    G = E / (2 * (1 + nu))
    def sectie(h):
        bb, hh = min(b, h), max(b, h)
        beta = 1 / 3 - 0.21 * bb / hh * (1 - (bb / hh) ** 4 / 12)
        return E * b * h ** 3 / 12, G * beta * hh * bb ** 3
    knopen, idx = [], {}
    def knoop(x, z):
        key = (round(x, 2), round(z, 2))
        if key not in idx:
            idx[key] = len(knopen)
            knopen.append(key)
        return idx[key]
    elementen = []
    def lijn(punten, h):
        """punten langs een lijn (gesorteerd), onderverdeeld tot ~stap mm"""
        ei, gj = sectie(h)
        for (x0, z0), (x1, z1) in zip(punten, punten[1:]):
            L = math.hypot(x1 - x0, z1 - z0)
            n = max(1, int(math.ceil(L / stap)))
            prev = knoop(x0, z0)
            for i in range(1, n + 1):
                cur = knoop(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)
                elementen.append((prev, cur, ei, gj))
                prev = cur
    rand = set()
    # ribben langs Z op x = ±xs: kruisingen met de dwarsrib (z = 0) en de ringen
    for xr in V['xs']:
        for x in (xr, -xr):
            zr = math.sqrt(R * R - x * x)
            zs = {-zr, zr, 0.0}
            for rg in ringen:
                if rg > abs(x):
                    zz = math.sqrt(rg * rg - x * x)
                    zs |= {zz, -zz}
            zs = sorted(zs)
            lijn([(x, z) for z in zs], V['h'])
            rand |= {knoop(x, -zr), knoop(x, zr)}
    xs = sorted({-R, R, *[s * xr for xr in V['xs'] for s in (1, -1)], *[s * rg for rg in ringen for s in (1, -1)]})
    lijn([(x, 0.0) for x in xs], V['h'] - 0.1)
    rand |= {knoop(-R, 0.0), knoop(R, 0.0)}
    for rg in ringen:
        hoeken = set()
        for xr in V['xs']:
            for x in (xr, -xr):
                if rg > abs(x):
                    a = math.atan2(math.sqrt(rg * rg - x * x), x)
                    hoeken |= {a % (2 * math.pi), (-a) % (2 * math.pi)}
        hoeken |= {0.0, math.pi}
        hoeken = sorted(hoeken)
        pts = [(rg * math.cos(a), rg * math.sin(a)) for a in hoeken] + [(rg, 0.0)]
        # elk stuk tussen twee kruisingen als boog uit korte rechte stukjes
        ei, gj = sectie(V['h'] - 0.2)
        for a0, a1 in zip(hoeken, hoeken[1:] + [hoeken[0] + 2 * math.pi]):
            n = max(1, int(math.ceil(rg * (a1 - a0) / stap)))
            prev = knoop(rg * math.cos(a0), rg * math.sin(a0))
            for i in range(1, n + 1):
                a = a0 + (a1 - a0) * i / n
                cur = knoop(rg * math.cos(a), rg * math.sin(a))
                elementen.append((prev, cur, ei, gj))
                prev = cur
    n = len(knopen)
    K = np.zeros((3 * n, 3 * n))
    for i, j, ei, gj in elementen:
        (x0, z0), (x1, z1) = knopen[i], knopen[j]
        L = math.hypot(x1 - x0, z1 - z0)
        if L < 1e-6:
            continue
        ex, ez = (x1 - x0) / L, (z1 - z0) / L
        # lokale vrijheidsgraden (w, helling, wringhoek) uit de globale (w, ωx, ωz): helling = ωz ex − ωx ez, wring = ωx ex + ωz ez
        T = np.zeros((6, 6))
        for k in (0, 3):
            T[k, k] = 1
            T[k + 1, k + 1], T[k + 1, k + 2] = -ez, ex
            T[k + 2, k + 1], T[k + 2, k + 2] = ex, ez
        kb = ei / L ** 3 * np.array([[12, 6 * L, -12, 6 * L], [6 * L, 4 * L * L, -6 * L, 2 * L * L],
                                       [-12, -6 * L, 12, -6 * L], [6 * L, 2 * L * L, -6 * L, 4 * L * L]])
        kl = np.zeros((6, 6))
        bi = [0, 1, 3, 4]
        for a in range(4):
            for c in range(4):
                kl[bi[a], bi[c]] = kb[a, c]
        kt = gj / L
        kl[2, 2] += kt; kl[5, 5] += kt; kl[2, 5] -= kt; kl[5, 2] -= kt
        kg = T.T @ kl @ T
        dofs = [3 * i, 3 * i + 1, 3 * i + 2, 3 * j, 3 * j + 1, 3 * j + 2]
        K[np.ix_(dofs, dofs)] += kg
    vrij = [d for d in range(3 * n) if not (d % 3 == 0 and d // 3 in rand)]
    Kf = K[np.ix_(vrij, vrij)]
    lasten = [d for d in vrij if d % 3 == 0]
    pos = {d: k for k, d in enumerate(vrij)}
    B = np.zeros((len(vrij), len(lasten)))
    for c, d in enumerate(lasten):
        B[pos[d], c] = F
    W = np.linalg.solve(Kf, B)
    w = [W[pos[d], c] for c, d in enumerate(lasten)]
    k = int(np.argmax(w))
    return max(w), knopen[lasten[k] // 3], n, len(elementen)


# ---------------------------------------------------------------- 7.2: scenario's voor de filtermelding en de veiligheid
def sensor_dp_x(q, m=1.0, k=1.0, dicht=0.0, rho=RHO):
    """wat de drukmeter ziet met een (deels) afgedekt rooster en een andere luchtdichtheid; het filter is laminair (Δp ~ v,
    hangt van de viscositeit af, niet van de dichtheid), het rooster kwadratisch (~ rho)"""
    v = q / 3600
    f = F_ROOSTER * (1 - dicht)
    rooster = k * zeta_plaat(f) * 0.5 * rho * (v / A_OPENING) ** 2
    return rooster + m * filter_dp(FILTERS[GEKOZEN])(q)


def werkpunt_x(dpf, r=1.0, k=1.0, dicht=0.0, rho=RHO):
    """werkpunt met een afgedekt rooster (dicht) en luchtdichtheid rho; de ventilator geeft p ~ rho"""
    lo, hi = 0.0, FAN[-1][0] * r
    for _ in range(60):
        m = (lo + hi) / 2
        if fan_p(m, r) * rho / RHO > dpf(m) + dp_rest(m, k, dicht, rho):
            lo = m
        else:
            hi = m
    return lo


def zonder_filter_verhouding(r, k=1.0):
    """sensordruk zonder filter (de luchtweg is dan lichter: meer debiet) gedeeld door de schone sensordruk, op stand r"""
    s = filter_dp(FILTERS[GEKOZEN])
    q0 = werkpunt(s, r, k)
    q1 = werkpunt(lambda q: 0.0, r, k)
    return sensor_dp(q1, 0.0, k) / sensor_dp(q0, 1.0, k)


# ---------------------------------------------------------------- 7.2: tafelblad LAGKAPTEN (sandwich) met de uitsparingen
# IKEA LAGKAPTEN 140 x 60: 34 mm, hardboard, spaanplaat (rand), papieren honingraat (ikea.com, 2026); max. 50 kg verdeeld,
# 15 kg geconcentreerd. Huiden en kern: niet opgegeven -> AANNAME 3 mm vezelplaat (na te meten bij de eerste uitsparing).
BLAD = dict(L=0.680, t=0.003, h=0.034, b=0.600, E=(2500e6, 4000e6), G=(2e6, 6e6))  # m, Pa; E vezelplaat, G papieren kern: AANNAME
GAT = dict(boven=0.286, onder=0.286)  # m weggenomen breedte in de doorsnede x = 0 (8.1: alleen de doorgaande uitsparing 286 x 286)


def doorbuiging(P, E, G, b_boven, b_onder):
    """middenlast P (N) op een vrij opgelegde sandwichbalk (de opening tussen de twee ALEX-kasten, 680 mm), ongunstig: de
    kleinste doorsnede (met de uitsparingen) over de hele lengte. Buiging (huiden) + afschuiving (kern). Geeft mm en MPa."""
    t, d, L = BLAD['t'], BLAD['h'] - BLAD['t'], BLAD['L']
    A1, A2 = b_boven * t, b_onder * t
    EI = E * A1 * A2 / (A1 + A2) * d * d
    wb = P * L ** 3 / (48 * EI)
    ws = P * L / (4 * G * min(b_boven, b_onder) * d)
    sigma = P * L / 4 / (min(A1, A2) * d)
    return wb * 1000, ws * 1000, sigma / 1e6


# ---------------------------------------------------------------- uitvoer
def rij(*c):
    return '| ' + ' | '.join(str(x) for x in c) + ' |'


def f0(x):
    return f'{x:.0f}'


def f1(x):
    return f'{x:.1f}'.replace('.', ',')


def f2(x):
    return f'{x:.2f}'.replace('.', ',')


def maak():
    L = ['# Afzuiging: rekenblad', '',
         'Gemaakt door `docs/berekeningen.py` (niet met de hand aanpassen). Invoer en bronnen staan bovenaan dat script.',
         'Het is een ontwerpberekening: de metingen in `Vrijgave-en-meetplan.md` beslissen.', '',
         f'**Revisie: versie {REVISIE_V} ({REVISIE_D}).** Het hele rekenblad rekent met het model van {REVISIE_V}: de ventilator '
         'San Ace C225 9TS48P0H001 op 48 V (curve en tabel uit de catalogus van Sanyo Denki), het nagelfilter 175 x 175 x 10 in de '
         'filtercassette 214 x 220, het RVS-rooster van 296 x 296 op een frameopening van 275 x 275 '
         f'(laserrapport: {f1(LASER["open_cm2"])} cm² open, {f1(LASER["open_procent"])} %, {f1(LASER["open_boven_filter_cm2"])} cm² boven de cassette), '
         'de instroomtuit met keel Ø146 en het vingerrooster, de uitblaas door de bodemplaat en de zijwanden, de netadapter Mean '
         'Well GST120A48-P1M en de print in het vak van de module (geen voedingsbox meer), de ledstrip op 24 V van de print en de '
         'uitsparing van 286 x 286. De bronnen staan bovenaan `berekeningen.py`.', '',
         '**Zonder fabrikantwaarde (AANNAME, met een band):** de drukval en de vangst van het nagelfilter (een handelsfilter zonder '
         'datablad), de spreiding van de ventilator rond de cataloguscurve, het inbouwverlies, de ζ van de uitblaas, het vermogen '
         'van de ledstrip, de warmteoverdracht in het vak en de stijfheden van 6d. De metingen (L1, L2, G1, E1, M1, W1) beslissen.', '']

    L += ['## 1. Doel: hoeveel lucht', '',
          f'Vangst bij de bron: **{f1(V_VANG)} m/s op {X_HAND * 100:.0f} cm** boven het rooster (een nagelfrees werpt het stof weg: '
          'een actieve bron; ACGIH, Industrial Ventilation en HSE HSG258: 1,0 tot 2,5 m/s) en daarnaast 0,5 m/s op 10 cm. '
          f'Model: Dalla Valle, opening met flens: v = Q / (0,75 (10x² + A)), A = {A_OPENING * 1e4:.0f} cm² (de opening van het '
          f'frame, 275 x 275; het nagelfilter zelf is {A_FILTER_VOL * 1e4:.0f} cm²: de grotere A vraagt meer debiet voor dezelfde v op 5 cm, '
          'en met de opening van 8.1 telt A al mee naast 10x²). Dalla Valle geldt op de as en in '
          'stilstaande lucht: tocht en een draaiende frees maken het slechter; L2 meet met een draaiende frees en een deeltjesteller.', '',
          rij('debiet (m³/h)', 'v op 5 cm', 'v op 10 cm', 'v op 15 cm'), rij('---:', '---:', '---:', '---:')]
    for q in (200, 250, 300, 400, 500):
        L.append(rij(q, f2(v_vang(q, 0.05)), f2(v_vang(q, 0.10)), f2(v_vang(q, 0.15))))
    qmin = q_voor_vang()
    q5, q10 = q_voor_vang(V_VANG, X_HAND), q_voor_vang(V_VANG2, X_HAND2)
    s_gek = filter_dp(FILTERS[GEKOZEN])
    q_boost = werkpunt(s_gek, 1.0)
    q_1m10 = q_voor_vang(1.0, 0.10)
    L += ['', f'**Minimum: {f0(qmin)} m³/h**: 1,0 m/s op 5 cm vraagt {f0(q5)} m³/h, 0,5 m/s op 10 cm vraagt {f0(q10)} m³/h; het grootste telt, '
          'op elke beschermende stand tot de melding "filter vervangen" (het onderhoudseindpunt, 3b). '
          f'**Ontwerpdebiet: {f0(Q_REF)} m³/h** met een schoon filter ({f2(v_vang(Q_REF, 0.05))} m/s op 5 cm, {f2(v_vang(Q_REF, 0.10))} m/s op 10 cm). '
          f'1,0 m/s op 10 cm zou {f0(q_1m10)} m³/h vragen: '
          + (f'alleen boost met een schoon filter haalt dat ({f0(q_boost)} m³/h). ' if q_boost >= q_1m10 else 'meer dan boost. ')
          + 'Meer debiet geeft vooral meer geluid.', '',
          '**Werkhoogte: 5 cm boven het rooster**, af te dwingen met een lage polssteun of zijschotjes naast het rooster '
          '(keuze van Ian na W1). Boven 10 cm is de vangst niet ontworpen. '
          f'Op 15 cm haalt boost met een schoon filter {f2(v_vang(q_boost, 0.15))} m/s; '
          f'op de dagstand (80 %) is het op 15 cm ongeveer {f2(v_vang(werkpunt(s_gek, 0.8), 0.15))} m/s. Wie hoger boven het rooster werkt, vangt dus minder: '
          'leg de hand van de klant op het blad of op de rand van de plaat, met de nagel laag boven het rooster.', '']

    L += ['## 2. Weerstand van de luchtweg zonder filter', '',
          rij('onderdeel', 'ζ', 'oppervlak (cm²)', f'Δp bij {f0(Q_REF)} m³/h (Pa)'), rij('---', '---:', '---:', '---:')]
    for n, z, a in VERLIEZEN:
        v = Q_REF / 3600 / a
        L.append(rij(n, f2(z), f0(a * 1e4), f0(z * 0.5 * RHO * v * v)))
    L += [rij('**samen**', '', '', f'**{f0(dp_rest(Q_REF))}** ({f0(dp_rest(Q_REF, RUIM[0]))} tot {f0(dp_rest(Q_REF, RUIM[1]))})'), '',
          'ζ van de platen volgens Idelchik (dunne geperforeerde plaat); de instroom en de uitblaas zijn schattingen. '
          'Daarom staat overal een band van 0,7x tot 1,5x.', '',
          f'**Rooster:** {f1(LASER["open_boven_filter_cm2"])} cm² open boven de cassette en {f1(LASER["open_cm2"] - LASER["open_boven_filter_cm2"])} cm² '
          'erbuiten (boven de ledgoot en het klikkader), die voor de helft meetellen (AANNAME: hun lucht moet 4 mm onder de plaat '
          f'opzij naar het filter): werkzame open fractie {f2(F_ROOSTER)} van de frameopening. **Uitblaas:** {f0(A_UITBLAAS * 1e4)} cm² '
          f'vrije doorgang ({f0(A_UIT_RINGEN * 1e4)} cm² ringsleuven onder de waaier, {f0(A_UIT_BODEM * 1e4)} cm² sleuven in de bodemplaat '
          f'rond de ventilator, {f0(A_UIT_ZIJ * 1e4)} cm² sleuven in de zijwanden). Het vingerrooster (spleten 5,6 mm voor EN ISO 13857, 6b) '
          'zit in de keel van de tuit.', '']

    L += ['## 3. Werkpunt per filter', '',
          'Snijpunt van de ventilatorcurve (100 % en lager toerental, Q ~ n, p ~ n²) met filter plus luchtweg. '
          '"Vol" = 2x schoon (geen einddrukval van een fabrikant), alleen ter vergelijking: het filter wordt eerder vervangen (3b). '
          'Het nagelfilter staat er met beide grenzen van de aanname; de rest van het rekenblad rekent met de bovengrens.', '',
          rij('filter', f'Δp filter bij {f0(Q_REF)} (Pa)', 'max. debiet schoon', 'max. debiet vol', f'toerental voor {f0(Q_REF)} schoon',
              f'toerental voor {f0(qmin)} vol', f'dB(A) op 1 m / 0,5 m bij {f0(Q_REF)}'),
          rij('---', '---:', '---:', '---:', '---:', '---:', '---:')]
    for k, f in FILTERS.items():
        s, b = filter_dp(f), filter_dp(f, True)
        qs = [werkpunt(s, 1, k2) for k2 in RUIM]
        qb = [werkpunt(b, 1, k2) for k2 in RUIM]
        rs = [r_voor(Q_REF, s, k2) for k2 in RUIM]
        rb = [r_voor(qmin, b, k2) for k2 in RUIM]
        pct = lambda r: '—' if r is None else f'{r * 100:.0f} %'
        geluid = '—' if rs[1] is None else f'{f0(db(rs[0]))}–{f0(db(rs[1]))} / {f0(db(rs[0], 0.5))}–{f0(db(rs[1], 0.5))}'
        L.append(rij(f['naam'], f0(s(Q_REF)), f'{f0(qs[1])}–{f0(qs[0])}', f'{f0(qb[1])}–{f0(qb[0])}',
                     f'{pct(rs[0])}–{pct(rs[1])}', '— (haalt het niet)' if rb[1] is None else f'{pct(rb[0])}–{pct(rb[1])}', geluid))
    g = filter_dp(FILTERS[GEKOZEN])
    L += ['', '**Met het gekozen filter (schoon, bovengrens), per stand:** debiet en luchtsnelheid boven het midden van het rooster.', '',
          rij('toerental', 'min-1', 'debiet (m³/h)', 'op 5 cm', 'op 10 cm', 'op 15 cm', 'dB(A) op 1 m (model)'),
          rij('---:', '---:', '---:', '---:', '---:', '---:', '---:')]
    for r in (R_MIN, 0.5, 0.6, 0.7, 0.75, 0.8, 1.0):
        q = werkpunt(g, r)
        L.append(rij(f'{r * 100:.0f} %' + (' (boost)' if r == 1 else ' (laagste stand)' if r == R_MIN else ''), f0(r * N_VOL), f0(q),
                     f2(v_vang(q, 0.05)), f2(v_vang(q, 0.10)), f2(v_vang(q, 0.15)), f0(db(r))))
    q20 = q_voor_vang(0.5, 0.20)
    L += ['', f'20 cm boven het rooster haalt geen enkele stand 0,5 m/s: dat vraagt {f0(q20)} m³/h, meer dan boost met een schoon filter '
          f'({f0(q_boost)} m³/h). Alle werkpunten hierboven zijn zonder inbouwverlies (3g).']
    L += ['', 'De stand is een fractie van het volle **toerental** (2900 min-1): de firmware regelt het toerental (ijktabel PWM -> '
          'toerental plus bijregeling op de tacho, regel.h). Debiet, geluid en warmte in dit rekenblad gebruiken dezelfde '
          f'grootheid. De catalogus geeft de C225 van 15 % PWM (1000 min-1, {f0(100 * R_MIN)} % van vol) tot 100 % PWM: daarom begint de '
          f'zuigkracht op de knop bij 35 % (`minPct` in regel.h). Het geluid volgt ΔL = {f0(G_EXP)} log10(n/n_vol) (uit de twee '
          'catalogusregels: 70,5 dB(A) bij 2900 en 52,0 dB(A) bij 1000 min-1) en een vrije puntbron; roosterfluit, kastresonantie en '
          'galm komen erbij (meten: poort G1).', '']
    L += vervangen_en_geluid()

    # ---- 3e filtermelding: hand op het rooster, luchtdichtheid, toerentalband
    s = filter_dp(FILTERS[GEKOZEN])
    r0 = 0.8
    f80 = firmware_factor(r0)
    q0 = werkpunt(s, r0)
    ref = sensor_dp(q0)
    L += ['### 3e. Valse meldingen "filter vervangen" (versie 7.2)', '',
          f'Op 80 % meldt de firmware bij {f"{f80:.3f}".replace(".", ",")} x de schone sensordruk (geïnterpoleerd tussen 75 en 85 %). Wat verschuift die verhouding zonder dat het filter voller is? '
          'Per geval de verhouding sensordruk / schoon met een schoon filter:', '',
          rij('geval', 'debiet (m³/h)', 'sensordruk / schoon', 'zonder venster', 'met het minimum over 5 min'), rij('---', '---:', '---:', '---', '---')]
    gevallen = [('schoon, gewone lucht', 0.0, RHO, 1.0), ('luchtdichtheid +5 % (koud, hoge luchtdruk)', 0.0, RHO * 1.05, 1.0),
                ('toerental 3 % te hoog (rand van de bewaking)', 0.0, RHO, 1.03), ('beide samen', 0.0, RHO * 1.05, 1.03)]
    gevallen += [(f'hand op het rooster: {f0(d * 100)} % van de gaten dicht', d, RHO, 1.0) for d in (0.25, 0.5, 0.75)]
    for naam, d, rho, rr in gevallen:
        q = werkpunt_x(s, r0 * rr, 1.0, d, rho)
        v = sensor_dp_x(q, 1.0, 1.0, d, rho) / ref
        vals = v >= f80
        venster = 'ook geen melding' if not vals else ('geen melding als de hand niet 5 min onafgebroken ligt' if d else '**zou melden**')
        L.append(rij(naam, f0(q), f2(v), '**valse melding**' if vals else 'geen melding', venster))
        if not d:
            assert v < f80, f'{naam}: valse melding zonder hand'
    L += ['', 'Een hand op het rooster doet de druk onder het filter stijgen (meer onderdruk), net als een vol filter. Daarom beslist '
          'de firmware sinds 7.2 op het **minimum over 5 minuten** werktijd op een te bewaken stand (10 emmers van 30 s): een hand, '
          'een arm of een handdoek die even op het rooster ligt, telt niet. Pas als de druk 5 minuten aan een stuk boven de grens blijft, '
          'komt de melding, en dan blijft ze staan (hysterese, ook na een herstart) tot een nieuw filter geijkt is. Luchtdichtheid en '
          'toerentalband samen blijven onder de grens (tabel; zo getest in test_regel).', '',
          '**Ander merk filter:** nagelfilters van een ander merk kunnen veel meer of minder weerstand hebben (de aanname alleen al '
          'loopt van 1x tot 2x). Een ijking meer dan 15 % boven de eerste wordt geweigerd; sinds 7.2 is "ander merk filter" '
          'een eigen handeling op de knop (op "Nieuw filter?" 3 s vasthouden): de eerste ijking vervalt en de nieuwe wordt de referentie. '
          'Een ijking onder 0,70 x de eerste wordt geweigerd (geijkt zonder filter of met een kier).', '']
    # ---- 3f filter ontbreekt: stoppen op elke stand
    L += ['### 3f. Filter ontbreekt of geen luchtstroom: stoppen (versie 7.2)', '',
          f'Zonder filter is de luchtweg lichter: meer debiet, maar de sensor ziet alleen nog het rooster. De verhouding sensordruk / '
          f'schoon (bij hetzelfde toerental) per stand, over de band van de luchtweg (0,7x tot 1,5x); de firmware stopt na 3 s onder '
          f'{f2(FW["lek"])} x:', '',
          rij('stand', 'zonder filter (x schoon)', 'schoon, toerental 3 % te laag (x schoon)', 'onderscheid'), rij('---:', '---:', '---:', '---')]
    for r in (0.35, 0.5, 0.75, 0.8, 1.0):
        zf = max(zonder_filter_verhouding(r, k) for k in RUIM)
        laag = min(sensor_dp(werkpunt(s, r * 0.97, k), 1.0, k) / sensor_dp(werkpunt(s, r, k), 1.0, k) for k in RUIM)
        ok = zf < FW['lek'] < laag
        L.append(rij(f'{r * 100:.0f} %', f2(zf), f2(laag), 'ja' if ok else '**nee**'))
        assert ok, f'stand {r}: filter ontbreekt niet te onderscheiden'
    L += ['', 'Zonder filter ligt de sensordruk op elke stand ver onder de grens, een schoon filter op een iets te laag toerental '
          'ruim erboven: de stop kan op elke stand. De firmware vergelijkt met de schone druk bij het **gemeten** toerental (uit de '
          'ijking) en oordeelt pas als de ventilator opgelopen is: tijdens de zachte start geen valse stop (getest). Daarna start de '
          'ventilator pas weer na UIT en een nieuwe AAN op de knop. Een kleine kier ziet de drukmeter niet (6c): daarom blijft de '
          'controle van de lip bij elke wissel; en het vingerrooster is de vaste afscherming (6b), de stop komt erbovenop.', '']

    L += ['## 4. Elektriek', '',
          'Alles zit in het vak van de module: de netadapter -T1 (Mean Well GST120A48-P1M, 48 V, 120 W, klasse I, C14) en de '
          'print -U1 met -X1, -R13, -F1, -C2, de regelaars -T3 (5 V) en -T4 (24 V voor de leds), -Q1 tot -Q3, -K1 en -K2. '
          'Het vermogen van de ventilator tegen het toerental: een kromme a + b n³ door de twee catalogusregels (11,5 W bij '
          f'1000 min-1, 99,8 W bij 2900 min-1: a = {f1(FAN_A0)} W, b = {f1(FAN_B3)} W; de vorm is een AANNAME, de punten niet).', '']
    p5 = sum(P_5V.values()) / ETA_BUCK  # gemiddeld, op 48 V
    i5 = sum(I_5V_PIEK.values())
    p5_piek = i5 * 5 / ETA_BUCK
    led_in = P_LED / ETA_LED
    gevallen = [('dagstand 80 %, leds vol, 5 V gemiddeld', fan_w(0.8) + led_in + p5),
                ('boost 100 %, leds hoogstens 50 % (firmware), 5 V gemiddeld', fan_w(1.0) + LED_HOOG * led_in + p5),
                ('boost 100 %, leds 50 %, 5 V-piek (knop en module zenden tegelijk)', fan_w(1.0) + LED_HOOG * led_in + p5_piek),
                ('foutgeval: boost 100 %, leds vol (grens van de firmware weg), 5 V-piek', fan_w(1.0) + led_in + p5_piek)]
    L += [rij('post', 'waarde'), rij('---', '---'),
          rij('ventilator vol toerental (catalogus)', f'{f1(FAN_W)} W, {f2(FAN_A)} A'),
          rij('ventilator op de dagstand (80 %)', f'{f1(fan_w(0.8))} W'),
          rij(f'ledstrip vol (AANNAME {f0(P_LED)} W) via -T4, η {f2(ETA_LED)}', f'{f1(led_in)} W uit 48 V; {f2(P_LED / 24)} A van de {f0(LED_A_MAX)} A van de D42V55F24 ({f0(100 * P_LED / 24 / LED_A_MAX)} %)'),
          rij('5 V gemiddeld (knop + module + drukmeter + diode) via -T3, η ' + f2(ETA_BUCK), f'{f1(p5)} W'),
          rij('5 V piek (knop en module zenden tegelijk)', f'{f2(i5)} A van de {f0(BUCK_A)} A van de D42V55F5 ({f0(100 * i5 / BUCK_A)} %)')]
    for naam, p in gevallen:
        L.append(rij(f'totaal op 48 V: {naam}', f'{f1(p)} W, {f2(p / U_DC)} A: adapter {f0(100 * p / ADAPTER["w"])} %, zekering {f0(100 * p / U_DC / ZEKERING)} % van In'))
    p_dag, p_boost = gevallen[0][1], gevallen[1][1]
    assert p_boost < 110.0, 'boost met leds op 50 % boven 110 W'
    assert gevallen[3][1] < ADAPTER_OVERLAST[0] * ADAPTER['w'], 'foutgeval boven de overlastgrens van de adapter'
    lo, hi = (x * ADAPTER['w'] / U_DC for x in ADAPTER_OVERLAST)
    L += ['', f'**Vermogensbudget:** op de dagstand {f0(p_dag)} W, met boost en de leds op 50 % {f0(p_boost)} W: onder de 110 W die schema blad 3 '
          f'als grens neemt. Zelfs als de firmware de leds niet begrenst en beide ESP32 tegelijk zenden, blijft het bij {f0(gevallen[3][1])} W, onder de '
          f'overlastgrens van de adapter ({f0(ADAPTER_OVERLAST[0] * 100)} % = {f0(ADAPTER_OVERLAST[0] * ADAPTER["w"])} W). **Aanloop:** de catalogus geeft '
          f'als hoogste opgenomen vermogen van de C225 {f0(FAN_W_MAX)} W ("maximum rated input"), en de handleiding van Sanyo Denki waarschuwt dat '
          'de inschakelstroom een veelvoud van de nominale stroom kan zijn. Boven 126 W (105 %) gaat de adapter in hiccup. De firmware '
          'start de ventilator zacht (50 % per seconde, regel.h, getest); of de aanloop daarmee onder 126 W blijft, staat nergens: '
          '**poort E1 meet de stroom bij het aanzetten en bij boost (open punt)**.', '',
          '**Beveiliging, van de bron naar de last:**', '',
          f'- **Adapter:** overlast vanaf {f0(ADAPTER_OVERLAST[0] * 100)} tot {f0(ADAPTER_OVERLAST[1] * 100)} % van 120 W, dus '
          f'{f1(lo)} tot {f1(hi)} A; dan hiccup (zet telkens even af en herstelt vanzelf). Overspanning (105 tot 135 %) en '
          'oververhitting: uit tot de stekker opnieuw in gaat (datablad Mean Well GST120A).',
          f'- **Zekering -F1:** Bel Fuse 0697W3150-01, traag, 3,15 A, 350 V AC / **72 V DC**, I²t 66 A²s (IEC 60127-3 blad 4; de 72 V DC '
          'komt uit de catalogus van de leverancier: het datablad van Bel nog bij het dossier leggen). '
          f'Bij {f2(lo / ZEKERING)} tot {f2(hi / ZEKERING)} x In smelt ze niet of pas na lange tijd (1,5 x In: {ZEK_TIJD[1.5]}): de adapter '
          'begrenst dus eerst. De zekering beschermt de bedrading op de print en de aders als de adapter zelf faalt of als er een fout '
          'is die hij niet ziet (schema blad 3).',
          '- **Schakelaar -Q4:** C&K D502J12S215PQA in de linkerzijwand. Sinds 8.0 schakelt hij geen vermogen meer: gesloten trekt hij '
          'EN van -T3 en -T4 naar M (de regelaars hebben intern 1 MΩ naar VIN: onder 0,5 V uit, boven 1 V aan; Pololu). Door de '
          f'schakelaar loopt dan 2 x {f0(U_DC)} µA (48 V over 1 MΩ per regelaar). Uit = 5 V en 24 V weg, -K1 zonder spanning, dus -Q2 open: de ventilator spanningsloos. '
          'De 48 V blijft op de print (stekker eruit voor werk aan het vak). De opgave van C&K is 10 A bij 30 V DC; of de schakelaar '
          '48 V over het open contact mag hebben, staat in die opgave niet: **na te kijken in het datablad van C&K (open punt)**.',
          '- **Ingang van de regelaars:** -C2 47 µF / 100 V vlak bij VIN (spanningspieken bij het insteken door de kabelinductie). '
          'De D42V55F5 en D42V55F24 mogen tot 60 V aan de ingang en hebben een ompolingsbeveiliging, een stroombegrenzing, een '
          'thermische uitschakeling en een zachte start (Pololu).',
          f'- **Ventilator spanningsloos zonder besturing:** -Q2 (IRF5210, P-kanaal, −100 V, RDS(on) hoogstens {f2(R_Q2)} Ω bij VGS −10 V) '
          'schakelt de 48 V naar de ventilator; -Q3 (BC546B) trekt zijn gate laag via de deler van 10 en 33 kΩ (schema blad 4; UGS = −48 x 10 / 43 = −11,2 V, '
          'binnen ±20 V; -R17 BZX79-C15 beperkt tot 15 V) zodra GPIO7 van -K1 hoog is. -R11 houdt de basis van -Q3 laag: zonder 5 V '
          'of 3,3 V, tijdens een reset of bij het flashen staat -Q2 open en krijgt de ventilator geen spanning. Verlies in -Q2: '
          f'{f2(FAN_A)}² x {f2(R_Q2)} Ω = {f2(FAN_A ** 2 * R_Q2)} W, zonder koellichaam {f0(FAN_A ** 2 * R_Q2 * RTH_Q2)} K boven de lucht in het vak '
          f'(RthJA {f0(RTH_Q2)} °C/W, Infineon).',
          '- **Ompoling:** de DC-kabel van de adapter wordt ingekort en op -X1 geschroefd: wie de aders verwisselt, zet −48 V op de '
          'print. Daarom zit -R13 (Schottky SB5100, 5 A / 100 V volgens de bestellijst) in sperrichting over -X1. Juist aangesloten spert '
          f'ze (geen verlies). Verkeerd om geleidt ze: de adapter gaat in hiccup ({f1(lo)} tot {f1(hi)} A in korte pulsen) en blijft daar tot '
          'de stekker eruit gaat; -F1 ziet die stroom niet (schema blad 3). De regelaars hebben bovendien hun eigen ompolingsbeveiliging. '
          'Meet + en − na vóór het vastschroeven (bouwschema).',
          '- **Tachoklem:** -R15/-R16 (BAT85) achter -R14 (4,7 kΩ, 0,6 W): een sluiting tussen +48 V en de tacho-ader duwt '
          f'{f1(U_DC / 4.7)} mA in -R15 naar 3,3 V in plaats van in de beschermdiode van GPIO4; -R14 verbruikt dan {f2(U_DC ** 2 / 4700)} W '
          '(onder 0,6 W). De tacho zelf is een open collector van hoogstens 30 V en 5 mA (Sanyo Denki): -R3 10 kΩ naar 3,3 V geeft 0,33 mA.',
          '- **Tacho:** -R14 en -C3 (2,2 nF naar M) bij GPIO4: τ = 10 µs; een tachopuls (hoogstens 97 Hz bij 2900 min-1, 2 pulsen per '
          'omwenteling) gaat er ongeschonden door, een stoorpiek van de PWM (25 kHz) niet. In de software telt een flank pas 1,5 ms na de '
          'vorige en komt het toerental uit de tijd tussen de pulsen (resolutie 1 µs).',
          '- **Leds:** -T4 heeft geen eigen schakelaar (EN aan -Q4, samen met -T3): aan, uit en dimmen gaan over de data (GPIO10, '
          '-K2 74AHCT125 naar 5 V, -R18 330 Ω). Zonder data blijft een WS2811-strip donker na het inschakelen; de firmware zet hem bij '
          'elke start eerst zwart (module/main.cpp, leds.h).',
          '- **Watchdog:** op de ESP32-C3 en de knop een task-watchdog van 3 s: loopt de lus vast, dan herstart de chip. '
          'Tijdens die herstart is -Q2 open (ventilator spanningsloos) en daarna staat alles UIT.',
          '- **Terugvoeding:** de Schottky-diode -R12 (1N5819) zit tussen de 5 V en de 5V-pin van de ESP32-C3: hangt de module aan '
          'een computer om te flashen, dan voedt de computer alleen de ESP32-C3, niet de regelaar en niet de knop. De knop flash je '
          'met de kabel uit de module (in de computer): dan is er geen tweede bron.', '',
          '**Waarheidstabel: wat doet de ventilator bij een fout?** (veilige toestand = stil en spanningsloos)', '',
          rij('toestand', '48 V', '5 V / 3,3 V', '-Q2 (48 V naar de ventilator)', 'PWM', 'ventilator', 'wat de gebruiker ziet'),
          rij('---', '---', '---', '---', '---', '---', '---'),
          rij('normaal UIT', 'ja', 'ja', 'open (GPIO7 laag)', '0 %', 'stil, spanningsloos', 'knop: UIT; leds uit'),
          rij('normaal AAN', 'ja', 'ja', 'dicht', 'geregeld', 'draait', 'knop: stand, Pa, tpm; leds in de kleur van de stand'),
          rij('5 V of 3,3 V valt weg (48 V blijft)', 'ja', 'nee', 'open (basis laag via -R11)', 'zwevend', 'stil, spanningsloos', 'knop zwart'),
          rij('reset of flashen van -K1', 'ja', 'ja', 'open (pinnen hoogohmig)', 'zwevend', 'stil', 'knop: UIT? (geen status)'),
          rij('kortsluiting in de USB-C-kabel naar de knop', 'ja', 'zakt (-T3 begrenst)', 'open', 'zwevend', 'stil', 'knop zwart'),
          rij('radio weg, -K1 werkt', 'ja', 'ja', 'dicht', 'laatste gewone stand', 'draait verder (geen boost), na 10 min stil', 'knop: AAN? / UIT?'),
          rij('filter eruit of slang los', 'ja', 'ja', 'open na 3 s', '0 %', 'stil na 3 s', 'knop: gestopt, filter ontbreekt'),
          rij('4 uur geen bediening', 'ja', 'ja', 'open', '0 %', 'stil', 'knop: 4 uur niets gedaan: uit'),
          rij('firmware loopt vast', 'ja', 'ja', 'open (watchdog-herstart)', 'zwevend', 'stil, daarna UIT', 'knop: UIT? / afzuiging herstart'),
          rij('PWM-draad los of gebroken', 'ja', 'ja', 'dicht', 'los', '**vol toerental** (open stuurdraad = 100 %)', 'knop: toerental wijkt af; UIT op de knop maakt hem spanningsloos'),
          rij('ventilator te traag of PWM verzadigd', 'ja', 'ja', 'dicht', 'geregeld', 'draait', 'knop: toerental wijkt af (geen filteroordeel)'),
          rij('-Q4 op uit', 'ja (op de print)', 'nee', 'open', '—', 'stil, spanningsloos', 'knop zwart, leds uit'),
          rij('-F1 gesmolten of stekker eruit', 'nee', 'nee', 'open', '—', 'stil', 'knop zwart'), '',
          'Na elke herstart van -K1 staat de afzuiging UIT tot een nieuwe handeling op de knop (regel.h, getest).', '',
          rij('kabel', 'mm²', 'lus (m)', 'I (A)', 'R lus (Ω)', 'ΔU (V)', 'verlies (W)'),
          rij('---', '---:', '---:', '---:', '---:', '---:', '---:')]
    for n, a, l, i in KABELS:
        r = RHO_CU * 2 * l / a
        L.append(rij(n, f2(a), f1(2 * l), f2(i), f2(r) if r >= 0.01 else f'{r:.3f}', f2(i * r), f2(i * i * r)))
    L += ['', f'Bij een fout begrenst de adapter op hoogstens {f1(hi)} A (hiccup), ook voor de aders van de ventilator (AWG 20). De '
          'spanningsval van enkele tientallen mV maakt voor de ventilator niets uit (bereik 36 tot 72 V). De tussenstekker -X12 '
          '(Molex Micro-Fit 3.0) draagt de ventilatorstroom over één contact heen en één terug; de toegelaten stroom per contact '
          'hangt bij Molex af van het aantal polen en de draad: na te kijken in het datablad van de gekochte reeks (open punt).', '']

    L += ['## 5. Warmte in het vak', '',
          'Sinds 8.0 is er geen voedingsbox meer: de adapter en de print zitten in het vak achter de ventilator, in de romp onder het '
          'blad (z −142 tot −95, 284 breed, tot 122,5 mm onder het blad). In het vak: het verlies van de adapter (P_uit (1/η − 1), '
          f'η {f2(ADAPTER["eta"])} volgens Mean Well), van de regelaars (-T3 η {f2(ETA_BUCK)}, -T4 η {f2(ETA_LED)}: de ondergrens van Pololu), van -Q2 '
          f'en wat de ESP32-C3, de drukmeter en de diode verbruiken ({f2(P_IN_VAK)} W), plus 0,3 W voor -F1 en de draden. De ventilator zelf '
          f'zit in de luchtstroom, niet in het vak. Model: alleen de wanden ({f0(VAK_A_WAND * 1e4)} cm²: achterwand en zijwanden onder het blad, '
          'bodem, voorwand naar de bak van de ventilator) met h = 5 tot 10 W/m²K (AANNAME); openingen naar de bak of naar buiten '
          'tellen niet mee, dus het model is ongunstig. De adapter mag volgens de deratingcurve van '
          'Mean Well (230 V AC, horizontaal) 100 % last tot 45 °C, lineair dalend naar 50 % bij 70 °C.', '',
          rij('stand', 'P uit de adapter (W)', 'last adapter', 'verlies in het vak (W)', 'ΔT lucht in het vak (K)',
              f'lucht in het vak bij {f0(T_KAMER)} °C', 'adapter mag tot', 'oordeel'),
          rij('---', '---:', '---:', '---:', '---:', '---:', '---:', '---')]

    def vakverlies(r, led=1.0, p5_=None):
        p5x = p5 if p5_ is None else p5_
        led_eff = ledgrens(r, led) * P_LED
        p = fan_w(r) + led_eff / ETA_LED + p5x
        i_fan = fan_w(r) / U_DC
        verlies = (p * (1 / ADAPTER['eta'] - 1) + led_eff * (1 / ETA_LED - 1) + sum(P_5V.values()) * (1 / ETA_BUCK - 1)
                   + P_IN_VAK + i_fan ** 2 * R_Q2 + 0.3)
        return p, verlies

    b0 = FW['bescherm']
    rijen = [(f'{f0(R_MIN * 100)} % (laagste stand), leds vol', R_MIN), ('60 %, leds vol', 0.6),
             (f'{f0(b0 * 100)} % (laagste beschermende stand), leds vol', b0),
             (f'{f0(FW["dagmax"] * 100)} % (dagstand: hoogste gewone stand), leds vol', FW['dagmax']), ('100 % (boost), leds 50 %', 1.0)]
    te_warm = []
    for naam, r in rijen:
        p, verlies = vakverlies(r)
        dts = [box_dt(verlies, h) for h in H_WAND]
        last = p / ADAPTER['w']
        t_hi = T_KAMER + dts[0]
        ok = t_hi < T_PETG_MAX and t_hi < adapter_tmax(last)
        if not ok and r < 1:
            te_warm.append(naam)
        L.append(rij(naam, f1(p), f'{f0(100 * last)} %', f2(verlies), f'{f0(dts[1])}–{f0(dts[0])}',
                     f'{f0(T_KAMER + dts[1])}–{f0(t_hi)} °C', f'{f0(adapter_tmax(last))} °C', 'binnen de grenzen' if ok else '**te warm bij h = 5**'))
    gem = (1 - BOOST_DEEL) * vakverlies(0.8)[1] + BOOST_DEEL * vakverlies(1.0)[1]
    dts = [box_dt(gem, h) for h in H_WAND]
    last_gem = ((1 - BOOST_DEEL) * vakverlies(0.8)[0] + BOOST_DEEL * vakverlies(1.0)[0]) / ADAPTER['w']
    t_gem = T_KAMER + dts[0]
    ok_gem = t_gem < T_PETG_MAX and t_gem < adapter_tmax(last_gem)
    L.append(rij('80 % met zoveel boost als het tegoed toelaat (1/5 op 100 %, gemiddeld)', '—', '—', f2(gem), f'{f0(dts[1])}–{f0(dts[0])}',
                 f'{f0(T_KAMER + dts[1])}–{f0(t_gem)} °C', f'{f0(adapter_tmax(last_gem))} °C (gemiddelde last {f0(100 * last_gem)} %)', 'binnen de grenzen' if ok_gem else '**te warm bij h = 5**'))
    # foutgeval: de ventilator blijft op 100 % (firmwarefout), de salon op T_KAMER_MAX, slechtste wand
    p100, v100 = vakverlies(1.0)
    t_fout = T_KAMER_MAX + box_dt(v100, H_WAND[0])
    t_fout_hi = T_KAMER_MAX + box_dt(v100, H_WAND[1])
    # het oppervlak van de adapter is warmer dan de lucht in het vak
    p_dag, v_dag = vakverlies(FW['dagmax'])
    v_adapter = p_dag * (1 / ADAPTER['eta'] - 1)
    a_adapter = 2 * (0.167 * 0.067 + 0.167 * 0.035 + 0.067 * 0.035)  # m², 167 x 67 x 35
    dt_opp = [v_adapter / (h * a_adapter) for h in (8.0, 5.0)]  # K: AANNAME h 5 tot 8 W/m²K
    t_dag = [T_KAMER + box_dt(v_dag, hw) for hw in H_WAND]
    L += ['', '**Boost** is continu op 100 % te warm in het ongunstige model, maar het boosttegoed laat hoogstens 1/5 van de tijd '
          'boost toe; gemiddeld (de laatste rij van de tabel) blijft het binnen de grenzen.', '',
          f'**Oppervlak van de adapter:** het model hierboven rekent de lucht, niet de behuizing. Bij {f1(v_adapter)} W verlies (dagstand) '
          f'over {f0(a_adapter * 1e4)} cm² is de behuizing {f0(dt_opp[0])} tot {f0(dt_opp[1])} K warmer dan de lucht in het vak (h 5 tot 8 W/m²K, '
          f'AANNAME): {f0(min(t_dag) + dt_opp[0])} tot {f0(max(t_dag) + dt_opp[1])} °C op de dagstand. Mean Well geeft de werktemperatuur van '
          'de omgeving (tot 70 °C met derating), niet die van de behuizing. De wand van het vak is PETG (warmtevervorming 68 °C): waar '
          'de adapter de wand raakt, kan het PETG zacht worden. **Open punt:** afstandhouders tussen adapter en wand, of een '
          'hittebestendige tussenplaat (keuze voor Ian na E1). Poort E1 meet met thermokoppels op de adapter, de wand '
          'naast de adapter, de regelaars, -Q2 en de motor (4 uur op 100 % met de leds vol).', '',
          f'**Foutgeval:** blijft de ventilator door een fout continu op 100 % in een salon van {f0(T_KAMER_MAX)} °C, dan wordt de lucht in '
          f'het vak {f0(t_fout_hi)} tot {f0(t_fout)} °C (h = 10 tot 5), tegen {f0(T_PETG_MAX)} °C voor het PETG en {f0(adapter_tmax(p100 / ADAPTER["w"]))} °C '
          'voor de adapter op die last. Het boosttegoed (hoogstens 1/5 van de tijd op 100 %, begint na elke start op 0, regel.h, '
          'getest) houdt het gewone gebruik eronder; valt de besturing weg, dan staat de ventilator stil (hoofdstuk 4).', '',
          '**Grenzen en gevolg:** ' + (f'met het ongunstige model (h = 5, zonder openingen) is het te warm in: {"; ".join(te_warm)}. ' if te_warm else
          'op elke gewone stand blijft de lucht in het vak onder de grenzen, ook met het ongunstige model (h = 5, zonder openingen). ')
          + ('Het continue foutgeval ligt erboven: de adapter schakelt bij oververhitting zelf af (Mean Well), het PETG van de romp heeft die bescherming niet. ' if t_fout >= min(T_PETG_MAX, adapter_tmax(p100 / ADAPTER['w'])) else 'Ook het foutgeval blijft eronder. ')
          + '**Dit is een ontwerpberekening met een ongunstig model; poort E1 (4 uur, thermokoppels) beslist** (meetplan rij E1). '
          'Helpt het niet, dan ventilatiesleuven hoog in de achterwand van het vak (een echte schoorsteen) of de stand begrenzen: '
          'keuze voor Ian.', '']

    L += ['## 6. Bevestiging', '',
          f'**Versie 8.1:** de moduleklauw is M4 (M4 x 70 DIN 7991 met een M4-moer DIN 934, s {f0(KLAUW["moer_s"])}), '
          f'{f0(KLAUW["b"])} breed en {f0(KLAUW["h"])} dik, arm {f0(KLAUW_M["arm"])}, naaf R{f1(KLAUW_M["naaf"])}, rubber neopreen '
          f'{f1(KLAUW["rubber_l"])} x {f0(KLAUW["b"])} x {f0(KLAUW["rubber"]["t"])} van {f1(KLAUW_M["rubber"][0])} tot {f0(KLAUW_M["rubber"][1])} mm '
          f'op de arm; de as staat op x {f1(KLAUW_M["x"])}. Uitgezwaaid wijst de arm naar buiten: de rand van de uitsparing '
          f'({f0(KLAUW_M["uitsparing"])} / 2) ligt {f1(KLAUW["zone"][0])} mm van de as, dus **grijpt maar {f1(GRIJP)} mm van het rubber** '
          f'onder het blad (van {f1(KLAUW["zone"][0])} tot {f1(KLAUW["zone"][1])} mm). Alleen dat stuk wordt ingedrukt; de rest hangt boven '
          'de uitsparing. De klemkracht hieronder is daarom met een rubber van '
          f'{f1(GRIJP)} x {f0(KLAUW["b"])} gerekend.', '',
          f'Montage van beide klauwtypen: draaien tot het rubberkussen het blad raakt, dan **een halve slag** ({f0(SLAG * 360)}°; '
          f'M4: {f2(SLAG * KLAUW["spoed"])} mm, was {f2(SLAG * 0.8)} mm met M5). '
          'De kracht volgt uit het rubber (Gent: E uit de Shore-hardheid, met de vormfactor) en de arm (PETG) in serie. De '
          'resultante van het contact ligt ergens op het rubber; beide randen worden gerekend, Shore 35 tot 45, koud en warm '
          f'({f0(T_MAX_KLAUW)} °C: stijfheid en sterkte x 0,9, AANNAME). De blijvende spanning is 1/5 van de vloeigrens '
          f'(47 MPa, Prusament PETG): {f1(PETG["kruip"])} MPa. Dat is een AANNAME (er is geen gepubliceerde kruipwaarde voor PETG), '
          'geen datablad.', '',
          rij('klauw', 'arm (mm)', 'rubber onder het blad', 'veer rubber (N/mm)', 'kracht na een halve slag (N)', 'buigspanning (MPa)', 'kruipgrens arm, slechtst (N)', 'marge', 'dak boven de moer (N)'),
          rij('---', '---', '---', '---:', '---:', '---:', '---:', '---:', '---:')]
    for naam, K, d in ((f'module (M4, {f0(KLAUW["b"])} x {f0(KLAUW["h"])})', KLAUW, 4), ('knop (M4, 6 x 5)', KNOPKLAUW, 4)):
        marge, fmax, g = klauw_band(K)
        # 7.4 (P2-9): de grootste kracht over de hele band (niet die van het geval met de kleinste marge)
        fs = [min(klauw_slag(K, SLAG, a, w)[0] for a in K['zone'] for w in (1.0, 0.9)),
              max(max(klauw_slag(K, SLAG, a, w)) for a in K['zone'] for w in (1.0, 0.9))]
        # 8.1: buigspanning in de arm bij de grootste kracht (σ = 6 F L / (b h²)), over de hele contactzone
        sig = max(6 * max(klauw_slag(K, SLAG, a, w)) * a / (K['b'] * K['h'] ** 2) for a in K['zone'] for w in (1.0, 0.9))
        assert marge >= 1.5, f'{naam}: te weinig marge op de kruipgrens'
        R = K['rubber']
        L.append(rij(naam, f'{f1(K["zone"][0])} tot {f1(K["zone"][1])}', f'neopreen Shore A 40, {f0(R["t"])} mm, {f1(R["l"])} x {f0(R["b"])}',
                     f'{f0(rubber_veer(35, R))}–{f0(rubber_veer(45, R))}', f'{f0(fs[0])}–{f0(fs[1])}', f1(sig), f0(g), f1(marge),
                     f0(klauw(K, d, K['zone'][1], 0.9)[1])))
    fmin4 = 4 * min(klauw_slag(KLAUW, SLAG, a, w)[0] for a in KLAUW['zone'] for w in (1.0, 0.9))
    fmax1 = max(max(klauw_slag(KLAUW, SLAG, a, w)) for a in KLAUW['zone'] for w in (1.0, 0.9))
    kw = [min(klauw_slag(KLAUW, 0.25, a, w)[0] for a in KLAUW['zone'] for w in (1.0, 0.9)),
          max(max(klauw_slag(KLAUW, 0.75, a, w)) for a in KLAUW['zone'] for w in (1.0, 0.9))]
    g34 = min(klauw(KLAUW, 4, a, w)[0] for a in KLAUW['zone'] for w in (1.0, 0.9))
    heel = max(klauw_slag(KLAUW, 1.0, KLAUW['zone'][1], 0.9))
    vol = dict(KLAUW, zone=(KLAUW_M['rubber'][0], KLAUW_M['rubber'][1]), rubber=dict(KLAUW['rubber'], l=KLAUW['rubber_l']))
    fvol = max(max(klauw_slag(vol, SLAG, a, w)) for a in vol['zone'] for w in (1.0, 0.9))
    L += ['', f'- **Waarom zo weinig genoeg is:** het gewicht van de module en de druk van handen gaan via de rand van het '
          'bovenframe (5 mm rondom: frame 296 op een uitsparing van 286) naar het blad, niet via de klauwen. De klauwen houden de '
          f'module alleen omlaag tegen optillen en trillen: samen minstens {f0(fmin4)} N. De module is sinds 8.0 zwaarder '
          '(ventilator, netadapter en print zitten erin; nog niet gewogen); dat gewicht rust op het frame, niet op de klauwen. '
          'De knop weegt 50 g en wordt alleen gedraaid en ingedrukt.',
          f'- **Druk op het blad:** het rubber drukt met {f1(GRIJP)} x {f0(KLAUW["b"])} mm op de onderhuid, met hoogstens '
          f'{f2(fmax1 / (GRIJP * KLAUW["b"]))} MPa: ver onder wat vezelplaat verdraagt (enkele MPa).',
          f'- **Minder grip:** lag het hele kussen ({f1(KLAUW["rubber_l"])} mm) onder het blad, dan gaf een halve slag tot '
          f'{f0(fvol)} N; met {f1(GRIJP)} mm is het hoogstens {f0(fmax1)} N per klauw. De marge op de kruipgrens is groot, de klemkracht '
          'klein. Poort M1 trekt eraan; is de module dan niet vast genoeg, dan een vaste aanslag of een dikker rubber (keuze voor Ian).',
          f'- **Een halve slag te veel** (dus een hele) geeft tot {f0(heel)} N bij de buitenrand: onder de kruipgrens ({f0(g34)} N). '
          'De handleiding zegt toch "een halve slag" en toont het met de schroefgleuf.',
          f'- **Hoe robuust is "een halve slag"? (7.4, P2-9)** Het moment van het eerste contact voel je op ongeveer een kwart slag: '
          f'dat geeft {f0(kw[0])} tot {f0(kw[1])} N (een kwart tot driekwart slag), terwijl de kruipgrens bij de buitenrand {f0(g34)} N is. '
          'Neopreen relaxeert daarna nog 20 tot 30 %. Met M4 en het kleine contact blijft de kracht ver onder de grens; een vaste '
          'aanslag (de naaf loopt tegen een kraag, het rubber een vaste maat ingedrukt) blijft een **keuze voor Ian**; poort M1 '
          'controleert de klauwen na 1 week.',
          '- **Voedingsbox:** vervalt sinds 8.0 (alles zit in de module); er gaan geen schroeven meer in de onderhuid.',
          '- **Frame op het blad (versie 7.2):** de rand van 5 mm van het bovenframe ligt op de bovenhuid; daaronder zit rondom een '
          'lat van 28 x 44 mm tussen de huiden (6d): de last van een leunende arm gaat in hout, niet in 3 mm vezelplaat boven papier.',
          '- **Ventilatorschroeven (8.1):** de ventilator staat in een kom van de bodemplaat; 4 x M4 x 8 verzonken van onderen door de '
          'vloer van de kap (3 mm): 5 mm indraaiing in de motor. Met de vloer ±0,2 (print) en de schroeflengte ±0,2 (ISO 4759-1, '
          'klasse A): 4,6 tot 5,4 mm. De maattekening van de C225 (catalogus Sanyo Denki) geeft 4 x M4 op Ø58 met "bolt length: 6 mm '
          'max." in de motor: 5,4 mm blijft eronder. Aanhaalmoment hoogstens 0,78 N·m (handleiding Sanyo Denki M0011876C). Poort M2 '
          'kijkt of de schroef niet op de bodem van het gat staat.', '']

    # ---- 6b vingerrooster
    w, plek, nk, ne = vingerrooster_fe()
    V = VINGER
    zak = 6 - math.sqrt(36 - (V['spleet'] / 2) ** 2)  # bolle vingertop R6 in een spleet van 5,6
    ruimte = V['vrij'] - max(0.0, zak - V['h'])  # onder de ribben is het oog open tot de naaf
    assert w * 2 <= ruimte, 'vingerrooster buigt te ver door'
    w0 = vingerrooster_fe(ringen=[])[0]
    afstand = V['h'] + V['rotor']
    spleet_max = V['spleet'] + 0.2 * 2 / 2 + 0.1  # rib 1,6 +-0,2 en steek +-0,1 (geprint): de spleet hoogstens zoveel
    iso = [(4, 2), (6, 10), (8, 20), (10, 80), (12, 100), (20, 120)]  # EN ISO 13857:2019 tabel 4 (vanaf 14 jaar), sleuf
    # tabel 5 (personen vanaf 3 jaar), AANNAME: sleuf 4 < e <= 6 mm vraagt 20 mm (waarden uit het advies; na te kijken in de
    # norm zelf, die niet gratis is)
    iso5 = [(4, 2), (6, 20)]
    nodig4 = next(sr for e, sr in iso if spleet_max <= e)
    nodig = next(sr for e, sr in iso5 if spleet_max <= e)
    # maatketen van de waaier (8.1): de ventilator staat in de kom van de bodemplaat, de bodemplaat op 6 bussen in de romp,
    # de instroomplaat op de richel van de romp. Hoogte C225 99 +-1,5 (maattekening catalogus Sanyo Denki); de rest geprint
    KETEN = [('hoogte ventilator (catalogus: 99 ± 1,5)', 1.5), ('bodemplaat: vloer van de kom tot het steunvlak (print)', 0.2),
             ('romp: bussen tot richel (print)', 0.3), ('vlakheid instroomplaat (print, AANNAME)', 0.4)]
    nom_ax = 4.0
    wc = sum(t for _, t in KETEN)
    rss = math.sqrt(sum(t * t for _, t in KETEN))
    overlap = 2.0  # mm: de tuit steekt nominaal 2 mm in het oog
    radiaal = 2.3  # mm: tussen de buitenkant van de tuit en het oog (maak-afzuiging.mjs)
    rad_tol = 0.2 + 0.2 + 0.3 + 0.3  # gaten M4, bussen M3, instroomplaat in de romp, concentriciteit van het oog (AANNAME)
    assert nom_ax - wc >= 1.5, 'maatketen: te weinig axiale speling in het ongunstigste geval'
    assert radiaal - rad_tol > 0.5, 'maatketen: tuit te dicht bij het oog'
    afstand_min = afstand - KETEN[0][1]
    assert afstand >= nodig4, 'vingerrooster: nominaal te dicht bij de waaier voor EN ISO 13857 tabel 4'
    L += ['## 6b. Speling van de waaier en vingerrooster in het oog', '',
          '**Maatketen waaier tot instroomplaat (8.1).** Nominaal hangt de waaier '
          f'{f1(nom_ax)} mm onder de instroomplaat. Toleranties:', '',
          rij('schakel', '± (mm)'), rij('---', '---:'),
          *[rij(n, f1(t)) for n, t in KETEN],
          rij('**ongunstig opgeteld**', f'**{f1(wc)}**'), rij('statistisch (wortel uit de som van de kwadraten)', f1(rss)), '',
          f'Axiale speling: ongunstig {f1(nom_ax - wc)} mm, statistisch {f1(nom_ax - rss)} mm (eis: ≥ 1,5 mm, poort M2 meet op vier plaatsen met '
          'een voelermaat). De ventilator staat star (3h): geen rubber in de keten. '
          f'De tuit steekt nominaal {f1(overlap)} mm in het oog: ongunstig {f1(overlap - wc)} tot '
          f'{f1(overlap + wc)} mm (bij een negatieve waarde een spleet in plaats van overlap: dat kost wat debiet, raakt niets). Radiaal: '
          f'{f1(radiaal)} mm tussen de tuit en het oog; scheefstand ongunstig {f1(rad_tol)} mm (gaten, bussen, instroomplaat, concentriciteit '
          f'van het oog, AANNAME): er blijft minstens {f1(radiaal - rad_tol)} mm. Een vulring onder de bussen (0,5 mm) stelt de hoogte '
          'bij als M2 te weinig speling meet.', '',
          f'Het vingerrooster: {2 * len(V["xs"])} ribben 1,6 mm breed en {f1(V["h"])} mm hoog in de losse instroomtuit, op steek 7,2 (spleten '
          f'{f1(V["spleet"])} mm, met de printtolerantie hoogstens {f1(spleet_max)}), en drie ringen (r {", ".join(str(r) for r in V["ringen"])}). '
          f'De onderkant ligt {f1(-V["rotor"])} mm in het oog, de bovenkant {f1(afstand)} mm boven de waaier. De tuit schermt de rand van '
          'het oog af.', '',
          '**EN ISO 13857:2019, tabel 4 (personen vanaf 14 jaar, sleuf):** e ≤ 4 mm: 2 mm afstand; 4 < e ≤ 6: 10 mm; 6 < e ≤ 8: 20 mm; '
          '8 < e ≤ 10: 80 mm; 10 < e ≤ 12: 100 mm (bron: overgenomen in de veiligheidsgids van Troax, p. 6; de norm zelf is niet gratis). '
          f'Hier: e ≤ {f1(spleet_max)} mm, dus nodig {nodig4} mm; aanwezig {f1(afstand)} mm, met de hoogtetolerantie van de ventilator ten minste '
          f'{f1(afstand_min)} mm: **haalt tabel 4 nominaal' + (', maar niet in het ongunstigste geval**' if afstand_min < nodig4 else ' en in het ongunstigste geval**') + '. '
          f'**In een salon komen kinderen: tabel 5 (vanaf 3 jaar).** AANNAME: sleuf 4 < e ≤ 6 mm vraagt daar {nodig} mm (waarde uit het advies, '
          '**na te kijken in de norm zelf**). '
          + (f'**8.1 haalt dat niet** ({f1(afstand)} mm: de ribben zijn {f1(V["h"])} mm hoog, ze zouden {f0(nodig - V["rotor"])} mm moeten zijn, '
             'of de spleten 4 mm of smaller). **Keuze voor Ian** (hogere ribben in de tuit, smallere spleten met meer drukval, of de '
             'beoordeling op tabel 4 met een waarschuwing in de handleiding); de geometrie is in deze stap niet veranderd. '
             if afstand_min < nodig else '**voldoet**. ')
          + 'Binnen de keel is het eerste draaiende deel de naaf, dieper. De plaat en de cassette zijn zonder gereedschap af te nemen en '
          'tellen dus niet als afscherming; het vingerrooster is gelijmd (vaste afscherming). De sleuven in de bodemplaat en de '
          'zijwanden liggen onder het blad en zijn alleen bereikbaar met de module eruit (schakelaar uit, netsnoer eruit).', '',
          f'**Rekenmodel:** balkrooster ({nk} knopen, {ne} balkjes) met buiging en wringing; de uiteinden van de ribben op de rand '
          'van het oog als scharnier (ongunstiger dan ingeklemd); PETG E = 1200 MPa (1500 min 20 % voor warmte en printrichting). '
          f'Een last van **10 N** (projectkeuze, geen normwaarde) staat om de beurt op elke knoop (om de 2 mm). Grootste doorbuiging '
          f'onder de last: **{f2(w)} mm** (bij x = {f0(plek[0])}, z = {f0(plek[1])}); zonder de ringen zou dat {f2(w0)} mm zijn.', '',
          f'**Ruimte onder de ribben:** de ribben steken {f1(-V["rotor"])} mm in het oog; daaronder is het oog open tot de naaf (ongeveer {f0(V["vrij"])} mm, AANNAME). Een vinger (Ø12, bolle top R6, de '
          f'ongunstigste vorm) zakt {f1(zak)} mm in een spleet: dat blijft binnen de ribhoogte van {f1(V["h"])} mm. Beschikbaar: '
          f'{f2(ruimte)} mm, doorbuiging {f2(w)} mm: **factor {f1(ruimte / w)}**. Het rooster zit vast in de gelijmde '
          'instroomplaat en blijft staan als de cassette eruit is. Poort W1 controleert het met een proefvinger, nooit met een '
          'draaiende ventilator (schakelaar UIT, netsnoer eruit).', '']

    # ---- 6c afdichting van de cassette
    P = dict(t=0.5, over=2.5, shore=60, spleet=1.0, tol=0.2)
    E_lip = 0.0981 * (56 + 7.62336 * P['shore']) / (0.137505 * (254 - 2.54 * P['shore']))
    reik_min = P['over'] - P['tol'] - P['spleet']  # kleinste cassette, helemaal naar de andere kant geschoven
    mu = 1.8e-5
    dp_max = 1.5 * firmware_factor(1.0) * sensor_dp(werkpunt(filter_dp(FILTERS[GEKOZEN]), 1.0))
    omtrek = 2 * (0.214 + 0.220)
    lek = lambda h: omtrek * h ** 3 * dp_max / (12 * mu * 1e-3) * 3600  # m³/h door een spleet h (m), 1 mm lang, rondom
    L += ['## 6c. Afdichting van de cassette', '',
          'De filtercassette (PETG, 214 x 220 x 12, geprint: maattolerantie AANNAME ±0,2 mm) ligt los op een zachte foamband (6 x 4) '
          'op de steunrand, tussen een geleiderand met 1 mm speling rondom. **De afdichting is een lip** van zelfklevend '
          f'siliconenrubber (0,5 mm, Shore A 60, E ≈ {f1(E_lip)} MPa) op de geleiderand, {f1(P["over"])} mm over de nominale rand van de cassette: '
          'bij het inleggen buigt de cassette de lip naar onder en ze ligt rondom tegen de zijkant. De lucht boven de lip staat onder '
          'hogere druk dan eronder: de lip wordt in de spleet gedrukt (zelfversterkend). De foamband draagt de cassette.', '',
          '**Maatketen (min/max):**', '',
          rij('geval', 'waarde', 'gevolg'), rij('---', '---', '---'),
          rij('kleinste cassette (213,6 x 219,6), naar één kant geschoven', f'spleet tot {f1(2 * P["spleet"] + 2 * P["tol"])} mm aan de andere kant',
              f'de lip reikt nog {f1(reik_min)} mm tegen de zijkant: contact rondom'),
          rij('grootste cassette (214,4 x 220,4), naar één kant geschoven', 'spleet 0 mm aan die kant', 'de lip zit geklemd tussen cassette en rand: dicht'),
          rij('foamband 0 tot 3 mm ingedrukt (gewicht en onderdruk)', 'cassette 4 tot 1 mm hoger dan nominaal onder de RVS-plaat', 'de lip (2,5 mm neer) blijft over de rand'), '',
          f'**Wat er langs kan:** zou er rondom toch een spleet van 20 µm blijven, dan lekt er bij het grootste drukverschil '
          f'({f0(dp_max)} Pa, boost bij de melding, x 1,5) {f2(lek(20e-6))} m³/h langs de cassette (Poiseuille, 1 mm contact, omtrek '
          f'{f2(omtrek)} m): verwaarloosbaar. Bij 0,1 mm rondom is het {f1(lek(1e-4))} m³/h: dat sluit de lip juist uit. Ontbreekt de '
          f'cassette of ligt ze scheef (grote omloop), dan zakt de sensordruk onder {f2(FW["lek"])} x schoon en meldt de knop "filter '
          'ontbreekt of sluit niet af" (regel.h, 3f). Een kleine omloop ziet de drukmeter niet: daarom staat in de onderhoudsstappen '
          '"lip rondom tegen de cassette?" (zien en voelen).', '',
          '**Het nagelfilter in de cassette** ligt in een kom van 176 x 176 (0,5 mm speling rondom) op het bodemrooster, zonder eigen '
          'afdichting: de geplooide rand veert tegen de wand van de kom. Hoeveel lucht langs de rand van het filter gaat, is niet '
          'berekend (de veerkracht van het vlies is niet gekend): **open punt, poort L1** (rookproef langs de rand van de kom).', '']

    # ---- 6d tafelblad
    L += ['## 6d. Tafelblad LAGKAPTEN met de uitsparing (8.1)', '',
          'LAGKAPTEN is 34 mm dik: twee huiden van vezelplaat (hardboard) op een kern van papieren honingraat, met een rand van '
          'spaanplaat (IKEA). IKEA geeft 50 kg verdeeld en 15 kg geconcentreerd als grens. De dikte van de huiden staat nergens: '
          '**AANNAME 3 mm**, na te meten in het proefgat. Het blad ligt op twee ALEX-kasten: de vrije overspanning in het '
          'midden is 680 mm, en precies daar zit de uitsparing.', '',
          f'**Wat er weg is (ongunstigste doorsnede, x = 0):** sinds 8.0 is er geen voedingsbox en geen tweede uitsparing in de onderhuid '
          f'meer: alleen de doorgaande uitsparing van 286 x 286 voor de module. Van 600 mm blijft {f0((BLAD["b"] - GAT["boven"]) * 1000)} mm '
          'in beide huiden.', '',
          '**Rekenmodel:** vrij opgelegde sandwichbalk over 680 mm met een last in het midden, de verzwakte doorsnede over de hele '
          'lengte (ongunstig). Buiging door de huiden (E vezelplaat 2500 tot 4000 MPa, AANNAME), afschuiving door de papieren kern '
          '(G 2 tot 6 MPa, AANNAME: geen fabrikantwaarde). De latten rond de uitsparing maken de randen stijf maar tellen hier niet mee.', '',
          rij('last in het midden', 'doorbuiging buiging (mm)', 'doorbuiging afschuiving kern (mm)', 'samen (mm)', 'spanning huid (MPa)', 'zelfde blad zonder gat (mm)'),
          rij('---', '---:', '---:', '---:', '---:', '---:')]
    for P, naam in ((150, '150 N (15 kg: grens van IKEA voor een geconcentreerde last)'), (300, '300 N (iemand leunt met beide ellebogen)'), (500, '500 N (50 kg: zitten op het blad, buiten de grens)')):
        lo = doorbuiging(P, BLAD['E'][1], BLAD['G'][1], BLAD['b'] - GAT['boven'], BLAD['b'] - GAT['onder'])
        hi = doorbuiging(P, BLAD['E'][0], BLAD['G'][0], BLAD['b'] - GAT['boven'], BLAD['b'] - GAT['onder'])
        vol = doorbuiging(P, BLAD['E'][0], BLAD['G'][0], BLAD['b'], BLAD['b'])
        L.append(rij(naam, f'{f1(lo[0])}–{f1(hi[0])}', f'{f1(lo[1])}–{f1(hi[1])}', f'{f1(lo[0] + lo[1])}–{f1(hi[0] + hi[1])}', f1(hi[2]), f1(vol[0] + vol[1])))
    w150 = doorbuiging(150, BLAD['E'][0], BLAD['G'][0], BLAD['b'] - GAT['boven'], BLAD['b'] - GAT['onder'])
    assert w150[2] < 10, 'te veel spanning in de huid'
    L += ['', f'De spanning in de huid blijft klein (vezelplaat breekt bij enkele tientallen MPa). De doorbuiging met 15 kg is '
          f'hoogstens ongeveer {f1(w150[0] + w150[1])} mm, de kern bepaalt het meeste: dat is een AANNAME en daarom meet poort M1 het '
          f'(doorbuigproef met 15 kg op het frame en 50 kg verdeeld). Met het gat buigt het blad ongeveer {f1((w150[0] + w150[1]) / sum(doorbuiging(150, BLAD["E"][0], BLAD["G"][0], BLAD["b"], BLAD["b"])[:2]))} keer zoveel als zonder (ongunstig gerekend).', '',
          '**Latten tussen de huiden (werkwijze in de README en tekening AFZ-20):**', '',
          '- **Rond de uitsparing (286 x 286, doorgaand):** vier geschaafde vurenhouten latten 28 x 44 mm, elk 290 mm lang, in de '
          'holte langs elke zijde. Na het frezen de honingraat rondom 45 mm diep wegsnijden, de lat met PU-lijm of houtlijm D3 op '
          'beide huiden schuiven, de binnenkant gelijk met de rand van de uitsparing, en klemmen tot de lijm hard is. De rand van het '
          'frame en de klauwen (onder de onderhuid) drukken dan op hout.',
          '- **Kern 28 mm:** dat volgt uit de aanname van 3 mm per huid; is de kern anders, dan de lat op die maat schaven.',
          '- **Alternatief:** een massief blad (multiplex berken 30 mm of massief eiken 26 tot 30 mm): geen latten nodig, de klauwen '
          'werken van 10 tot 50 mm. Duurder en zwaarder.', '']

    # ---- 7 morsen
    vouw = (3.0, 5.0)  # mm: vouwsteek van het nagelfilter, AANNAME (de verkoper geeft ze niet)
    media = [175 / s * 2 * 0.010 * 0.175 for s in vouw]  # m² vlies
    ml = (min(media) * 100, max(media) * 300)
    plaat_cm2 = LASER['open_cm2'] / (LASER['open_procent'] / 100)
    L += ['## 7. Morsen (begrensd scenario)', '',
          'Scenario: een fles nagellak of remover van 15 ml valt om op het rooster. Een deel loopt door de gaten '
          f'({f0(LASER["open_procent"])} % van {f0(plaat_cm2)} cm² open, {f0(LASER["open_boven_filter_cm2"])} cm² recht boven de cassette, '
          'laserrapport 8.1); in het ongunstigste geval alles. De RVS-plaat en het siliconen van de lip kunnen ertegen; PETG niet tegen '
          f'aceton (docs/Materiaalstaat.md). Het nagelfilter (175 x 175 x 10) heeft {f2(min(media))} tot {f2(max(media))} m² vlies '
          f'(vouwsteek 3 tot 5 mm, AANNAME). AANNAME: vlies houdt 100 tot 300 g vloeistof per m² vast, dus {f0(ml[0])} tot {f0(ml[1])} ml: '
          + ('**15 ml blijft in het filter**. ' if ml[0] >= 15 else
             '**15 ml blijft meestal in het filter, maar in het ongunstigste geval niet helemaal**. ')
          + 'Wat langs de cassette op de instroomplaat valt (de gaten buiten de cassette), loopt over de plaat; wat door het filter of '
          'het vingerrooster komt, valt op de waaier en wordt naar buiten geslingerd door de sleuven van de bodemplaat en de zijwanden '
          '(onder het blad). De adapter en de print zitten in het vak achter de ventilator, in dezelfde romp: daarom eerst het '
          'netsnoer eruit.', '',
          'Na morsen: schakelaar UIT, netsnoer eruit, stilstand, het nagelfilter in een zak (weg), en dan de inspectie met '
          'afkeurgrenzen uit `onderhoud.mjs` ("Na morsen"). Voor de waaier: de USB-C-kabel eruit, het klikkader los, de vier klauwen '
          'los en de module er van boven uit; dan de bodemplaat met de ventilator los (6 x M3, van onderen) en ook het vak bij de '
          'adapter en de print nakijken. Niets staat dan onder spanning of draait.', '']
    (HIER / 'Berekeningen.md').write_text('\n'.join(L) + '\n', encoding='utf-8')
    print('\n'.join(L))


if __name__ == '__main__':
    maak()
