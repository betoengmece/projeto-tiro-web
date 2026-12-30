// Sem circuito, a chama piloto independe do chip e não consome fios.
export const pilotPercent = 12
export function flame(power, boost, energy=100) {
 if(energy===0)return {intensity:power*.23,reach:power*2.25,dps:43*power*pilotPercent/100,width:.33}
 const intensity = power * (100 + boost) / 100
 return { intensity, reach: 3.94 * intensity, dps: 43 * intensity*energy/100, width:.5+energy/200 }
}
