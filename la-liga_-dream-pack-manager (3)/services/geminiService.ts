
import { GoogleGenAI, Type } from "@google/genai";
import { Player, Rarity, MatchResult, LeagueParticipant } from "../types";

const ai = new GoogleGenAI(import.meta.env.VITE_GEMINI_API_KEY || "");

const DATA_REFERENCE = `
EQUIPOS Y JUGADORES CLAVE (PANINI 25-26):
1. DEPORTIVO ALAVÉS: Sivera, Tenaglia, Guevara, Guridi, Blanco, Carlos Vicente, Villalibre.
2. ATHLETIC CLUB: Unai Simón, Vivian, Paredes, Yeray, Nico Williams, Sancet, Iñaki Williams, Guruzeta.
3. ATLÉTICO DE MADRID: Oblak, Musso, Giménez, Le Normand, Gallagher, Koke, Griezmann, Julián Alvarez, Sorloth.
4. FC BARCELONA: Ter Stegen, Koundé, Cubarsí, Balde, Gavi, Pedri, Dani Olmo, Lamine Yamal, Lewandowski, Raphinha.
5. REAL BETIS: Adrián, Bartra, Natan, Lo Celso, Fornals, Isco, Abde, Bakambu, Antony.
6. RC CELTA: Iván Villar, Starfelt, Mingueza, Marcos Alonso, Fran Beltrán, Hugo Álvarez, Iago Aspas, Borja Iglesias.
7. ELCHE CF: Dituro, Bigas, Febas, Nico Fernández, Óscar Plano, Mourad.
8. RCD ESPANYOL: Cabrera, Calero, Gragera, Pol Lozano, Jofre, Puado, Pere Milla.
9. GETAFE CF: David Soria, Alderete, Djene, Diego Rico, Arambarri, Milla, Borja Mayoral.
10. GIRONA FC: Gazzaniga, Blind, Miguel Gutiérrez, Van de Beek, Yangel Herrera, Tsygankov, Asprilla, Stuani, Abel Ruiz.
11. LEVANTE UD: Alfonso Pastor, Dela, Iborra, Pablo Martínez, Morales, Brugué.
12. REAL MADRID: Courtois, Lunin, Carvajal, Rüdiger, Militao, Bellingham, Valverde, Mbappé, Vinícius, Rodrygo, Endrick.
13. RCD MALLORCA: Greif, Maffeo, Raillo, Mojica, Samu Costa, Darder, Dani Rodríguez, Muriqi, Larin.
14. C.A. OSASUNA: Sergio Herrera, Catena, Boyomo, Moncayola, Torró, Rubén García, Moi Gómez, Aimar Oroz, Budimir.
15. REAL OVIEDO: Aarón Escandell, David Costas, Colombatto, Cazorla, Hassan, Paulino.
16. RAYO VALLECANO: Batalla, Ratiu, Lejeune, Isi, Trejo, Camello, De Frutos, Álvaro García, Etienne Eto'o.
17. REAL SOCIEDAD: Remiro, Zubeldia, Pacheco, Brais Méndez, Sucic, Kubo, Barrenetxea, Oyarzabal, Óskarsson.
18. SEVILLA FC: Nyland, Badé, Gudelj, Sow, Lukebakio, Isaac Romero, Saúl.
19. VALENCIA CF: Dimitrievski, Mosquera, Gayà, Pepelu, Javi Guerra, Luis Rioja, Hugo Duro, Diego López.
20. VILLARREAL CF: Luiz Júnior, Diego Conde, Foyth, Parejo, Yeremy Pino, Gerard Moreno, Ayoze, Pépé.
`;

const PLAYER_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    name: { type: Type.STRING },
    team: { type: Type.STRING },
    nation: { type: Type.STRING },
    clubLogoUrl: { type: Type.STRING },
    position: { type: Type.STRING, enum: ['GK', 'DF', 'MD', 'FW'] },
    rating: { type: Type.NUMBER },
    rarity: { type: Type.STRING, enum: ['Bronze', 'Silver', 'Gold', 'Legend'] },
    price: { type: Type.NUMBER },
    imageUrl: { type: Type.STRING },
    stats: {
      type: Type.OBJECT,
      properties: {
        pac: { type: Type.INTEGER }, sho: { type: Type.INTEGER }, pas: { type: Type.INTEGER },
        dri: { type: Type.INTEGER }, def: { type: Type.INTEGER }, phy: { type: Type.INTEGER },
      },
      required: ['pac', 'sho', 'pas', 'dri', 'def', 'phy']
    }
  },
  required: ['id', 'name', 'team', 'nation', 'position', 'rating', 'rarity', 'price', 'stats']
};

const SYSTEM_INSTRUCTION = `Eres el motor de La Liga Panini 25-26. 
REGLA DE ORO: UNICIDAD TOTAL. No puedes generar un jugador que ya esté en la lista de "JUGADORES OCUPADOS".
Usa el checklist: ${DATA_REFERENCE}.
Ratings: Legend (88-99), Gold (82-87), Silver (75-81), Bronze (60-74).`;

export async function generatePackPlayers(rarity: Rarity, excludedNames: string[] = [], count: number = 5): Promise<Player[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Genera ${count} jugadores de rareza '${rarity}' del checklist. JUGADORES OCUPADOS (PROHIBIDOS): ${excludedNames.join(", ")}.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: { type: Type.ARRAY, items: PLAYER_SCHEMA }
    }
  });
  return JSON.parse(response.text || "[]");
}

export async function generateInitialSquad(): Promise<Player[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Genera una plantilla inicial de nivel BAJO (máximo 1-2 Silver, el resto Bronze) para un equipo recién fundado. Prioriza jugadores de equipos como Alavés, Espanyol, Getafe, Levante, Elche o Rayo Vallecano. Estructura: 18 jugadores (2 GK, 6 DF, 6 MD, 4 FW).`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: { type: Type.ARRAY, items: PLAYER_SCHEMA }
    }
  });
  return JSON.parse(response.text || "[]");
}

export async function generateLeagueParticipants(excludedNames: string[] = [], count: number = 4): Promise<LeagueParticipant[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Genera ${count} mánagers rivales con equipos iniciales humildes (Overall Rating entre 65 y 72). Los jugadores deben ser mayoritariamente Bronze. PROHIBIDO USAR: ${excludedNames.join(", ")}. Asegúrate de que entre los rivales tampoco se repitan jugadores.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            managerName: { type: Type.STRING },
            teamName: { type: Type.STRING },
            overallRating: { type: Type.NUMBER },
            squad: { type: Type.ARRAY, items: PLAYER_SCHEMA }
          },
          required: ['id', 'managerName', 'teamName', 'overallRating', 'squad']
        }
      }
    }
  });
  const data = JSON.parse(response.text || "[]");
  return data.map((p: any) => ({
    ...p,
    points: 0, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, isUser: false
  }));
}

export async function simulateMatchday(squad: Player[], matchDay: number): Promise<MatchResult> {
  const names = squad.map(p => `${p.name} (${p.team})`).join(", ");
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Simula la Jornada ${matchDay}. Mi equipo: ${names}. Narra sucesos basados en el checklist Panini 25/26 considerando que es una liga de nivel inicial modesta.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchDay: { type: Type.NUMBER },
          score: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          topPerformers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { playerId: { type: Type.STRING }, points: { type: Type.NUMBER }, reason: { type: Type.STRING } }
            }
          }
        },
        required: ['matchDay', 'score', 'summary', 'topPerformers']
      }
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function simulateAILigaResults(rivals: LeagueParticipant[]): Promise<{ id: string; score: number }[]> {
  const rivalData = rivals.map(r => ({ id: r.id, name: r.teamName, rating: r.overallRating }));
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Simula puntuaciones competitivas pero realistas para equipos humildes: ${JSON.stringify(rivalData)}.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: { id: { type: Type.STRING }, score: { type: Type.NUMBER } },
          required: ['id', 'score']
        }
      }
    }
  });
  return JSON.parse(response.text || "[]");
}

export async function simulateNewFriendJoining(excludedNames: string[] = []): Promise<LeagueParticipant> {
  const response = await ai.models.generateContent({
    model: 'gemini-1.5-flash',
    contents: `Crea un mánager con un equipo de nivel principiante (Bronze/Silver). PROHIBIDOS: ${excludedNames.join(", ")}.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          managerName: { type: Type.STRING },
          teamName: { type: Type.STRING },
          overallRating: { type: Type.NUMBER },
          squad: { type: Type.ARRAY, items: PLAYER_SCHEMA }
        },
        required: ['id', 'managerName', 'teamName', 'overallRating', 'squad']
      }
    }
  });
  const data = JSON.parse(response.text || "{}");
  return { ...data, points: 0, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, isUser: false };
}
