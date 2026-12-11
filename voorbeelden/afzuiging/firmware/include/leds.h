// De ledstrip rond de filtercassette (8.1, schema blad 6): WS2811, 24 V, RGB, 60 leds/m, ca. 0,95 m (-E1). De 24 V komt
// van -T4 (Pololu D42V55F24); de EN van -T3 en -T4 hangt samen aan de schakelaar -Q4, er is dus geen aparte
// voedingsschakelaar voor de leds: aan, uit en dimmen gaan alleen over de datalijn (GPIO10 -> -K2 74AHCT125 -> -R18 330 Ohm
// -> DIN). Hier staat alleen wat de strip moet tonen (zonder hardware, op de pc getest); src/module/main.cpp zendt het.
//
//   afzuiging UIT (stand 0)          leds uit
//   aan                              kleur volgt de zuigstand: van warm beige (35 %) naar licht beige (100 %), op de
//                                    helderheid van de knop (0 = uit)
//   storing                          rood, vast
//   filter vervangen                 de gewone kleur, elke 4 s twee keer kort rood (150 ms)
//   boven 90 % zuigen                hoogstens 50 % helderheid: ventilator (99,8 W) + leds + 5 V blijven onder 110 W van
//                                    de adapter van 120 W (schema blad 3, docs/Berekeningen.md 4)
#pragma once
#include <stdint.h>

#include "protocol.h"

namespace afzuiging {

constexpr int LED_HOOG_VANAF = 90;   // % zuigen: daarboven de leds begrenzen
constexpr int LED_MAX_HOOG = 50;     // % helderheid boven LED_HOOG_VANAF
constexpr int LED_STAP = 10;         // stap van de helderheid op de knop
constexpr int LED_STANDAARD = 60;    // helderheid na de eerste start
constexpr uint32_t LED_KNIPPER_MS = 4000, LED_FLITS_MS = 150;

struct Rgb {
  uint8_t r = 0, g = 0, b = 0;
};

/** de helderheid (0..100 %) die de strip werkelijk krijgt bij een stand (% toerental) en een gewenste helderheid */
inline int ledHelderheid(int stand, int gewenst) {
  if (stand <= 0 || gewenst <= 0) return 0;
  const int h = gewenst > 100 ? 100 : gewenst;
  return stand > LED_HOOG_VANAF && h > LED_MAX_HOOG ? LED_MAX_HOOG : h;
}

/** de kleur van de strip (8 bit per kanaal, al geschaald op de helderheid) bij deze status, op tijd nu (ms) */
inline Rgb ledKleur(const Status &s, uint32_t nu) {
  Rgb c;
  const int h = ledHelderheid(s.aan ? s.pct : 0, s.led);
  if (!h) return c;
  // de huisstijlkleuren van de knop: van 0x9C7A50 (laag) naar 0xF5E8D5 (vol), rood 0xE0533F
  int r = 0xE0, g = 0x53, b = 0x3F;
  const uint32_t fase = nu % LED_KNIPPER_MS;
  const bool flits = s.filterVol && (fase < LED_FLITS_MS || (fase >= 2 * LED_FLITS_MS && fase < 3 * LED_FLITS_MS));
  if (s.storing == STORING_GEEN && !flits) {
    const int p = s.pct < 35 ? 35 : s.pct > 100 ? 100 : s.pct;
    const int t = (p - 35) * 256 / 65; // 0..256
    r = 0x9C + (0xF5 - 0x9C) * t / 256;
    g = 0x7A + (0xE8 - 0x7A) * t / 256;
    b = 0x50 + (0xD5 - 0x50) * t / 256;
  }
  c.r = (uint8_t)(r * h / 100);
  c.g = (uint8_t)(g * h / 100);
  c.b = (uint8_t)(b * h / 100);
  return c;
}

} // namespace afzuiging
