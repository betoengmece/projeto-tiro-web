// The chip scales the jet once, before both rendering and collision.
export function flame(power, boost) {
 const intensity = power * (100 + boost) / 100
 return { intensity, reach: 3.94 * intensity, dps: 43 * intensity }
}
