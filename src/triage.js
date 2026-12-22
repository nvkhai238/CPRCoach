// "What should I do?" questions for a bystander. Each question has a yes and a no branch;
// a branch is either another question id or a result. Order follows the lay-rescuer
// sequence: danger, response, breathing (AHA 2020 / ERC 2021).
export const questions = {
  safe: { yes: 'responsive', no: 'result:unsafe' },
  responsive: { yes: 'choking', no: 'breathing' },
  breathing: { yes: 'result:recovery', no: 'result:cpr' },
  choking: { yes: 'result:choking', no: 'result:watch' }
};

// Where each result sends the rescuer (a view id), or null to stay on the answer.
export const results = { cpr: 'cpr', recovery: 'recovery', choking: 'choking', watch: null, unsafe: null };

export const FIRST = 'safe';

/** Next step after answering `answer` (true = yes) to question `id`. */
export function next(id, answer) {
  const q = questions[id];
  if (!q) throw new Error(`unknown question ${id}`);
  const target = answer ? q.yes : q.no;
  return target.startsWith('result:') ? { result: target.slice(7) } : { question: target };
}
