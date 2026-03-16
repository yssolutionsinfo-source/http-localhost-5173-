import { addMinutes, isBefore, isAfter, parseISO, format } from 'date-fns';

/**
 * Berekent de beste wandelmomenten.
 * @param {Object} hourlyData - Weerdata per uur van Open-Meteo
 * @param {number} durationMinutes - Gewenste wandelduur
 * @param {Date} currentTime - Huidige tijd/datum
 * @returns {Array} - Top 3 beste wandelmomenten
 */
export function findBestWalkTimes(hourlyData, durationMinutes, currentTime = new Date()) {
    const times = hourlyData.time;
    const blocksNeeded = Math.ceil(durationMinutes / 60);

    // We zoeken alleen naar momenten vanaf 'nu' tot middernacht (of max 24 uur vooruit)
    const endOfDay = new Date(currentTime);
    endOfDay.setHours(23, 59, 59, 999);

    let validStarts = [];

    for (let i = 0; i < times.length - blocksNeeded; i++) {
        const blockTime = parseISO(times[i]);

        // Alleen momenten in de toekomst en vandaag
        if (isBefore(blockTime, currentTime) && isBefore(addMinutes(blockTime, 60), currentTime)) {
            continue;
        }
        if (isAfter(blockTime, endOfDay)) {
            break;
        }

        // Verzamel weerstatistieken voor de duur van de wandeling
        let totalPrecipProb = 0;
        let totalPrecip = 0;
        let avgTemp = 0;
        let avgWind = 0;
        let avgCloud = 0;

        for (let j = 0; j < blocksNeeded; j++) {
            totalPrecipProb = Math.max(totalPrecipProb, hourlyData.precipitation_probability[i + j]);
            totalPrecip += hourlyData.precipitation[i + j];
            avgTemp += hourlyData.temperature_2m[i + j];
            avgWind += hourlyData.windspeed_10m[i + j]; // kilometers per hour
            avgCloud += hourlyData.cloudcover[i + j];
        }

        avgTemp /= blocksNeeded;
        avgWind /= blocksNeeded;
        avgCloud /= blocksNeeded;

        // Converteer wind km/h naar globale Bft schatting
        const bft = Math.round(avgWind / 5);

        // Bereken een score: lager is beter
        // Neerslag is de grootste straf
        let score = totalPrecipProb * 10 + totalPrecip * 50;

        // Te koud of te warm straffen we af (ideaal is ~18 graden)
        const tempDiff = Math.abs(avgTemp - 18);
        score += tempDiff * 2;

        // Wind straffen
        score += bft * 3;

        validStarts.push({
            startTime: blockTime,
            endTime: addMinutes(blockTime, durationMinutes),
            score,
            precipProb: totalPrecipProb,
            temp: Math.round(avgTemp),
            windBft: bft,
            cloudCover: Math.round(avgCloud),
            isDry: totalPrecipProb === 0 && totalPrecip === 0
        });
    }

    // Sorteer op beste score
    validStarts.sort((a, b) => a.score - b.score);

    // Return max 3 opties, filter duplicates die te dicht op elkaar zitten (binnen 1 uur)
    const results = [];
    for (const option of validStarts) {
        if (results.length >= 3) break;

        // Check if this option is at least 2 hours apart from already selected best options
        // om variatie te bieden ipv 14:00, 15:00, 16:00
        const isDistinct = results.every(res =>
            Math.abs(res.startTime.getTime() - option.startTime.getTime()) >= 120 * 60000
        );

        if (results.length === 0 || isDistinct) {
            results.push(option);
        }
    }

    // Als we nog geen 3 resultaten hebben, voeg de op-een-na-beste toe zonder distinct filter
    if (results.length < 3) {
        for (const option of validStarts) {
            if (results.length >= 3) break;
            if (!results.includes(option)) {
                results.push(option);
            }
        }
    }

    return results.map((res, index) => {
        // Genereer motivatie text
        let motivation = '';
        if (res.isDry) {
            motivation = `De kans op regen is 0% en de temperatuur is aangenaam (${res.temp}°C).`;
        } else if (res.precipProb < 20) {
            motivation = `Kleine kans op een drupje, maar overwegend droog (${res.temp}°C).`;
        } else {
            motivation = `Er is helaas geen volledig droog moment gevonden. Dit is de beste optie (Kans op regen: ${res.precipProb}%).`;
        }

        return {
            id: index,
            timeFormatted: format(res.startTime, 'HH:mm'),
            endTimeFormatted: format(res.endTime, 'HH:mm'),
            isBest: index === 0,
            motivation,
            ...res
        };
    });
}
