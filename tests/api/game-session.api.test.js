const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

async function registerAndLogin(suffix) {
  const schoolId = `2099-${7000 + suffix}`;
  await request(app).post('/api/v1/auth/register').send({
    school_id: schoolId,
    full_name: `Gameplay Player ${suffix}`,
    email: `gameplay-${suffix}-${Date.now()}@bombpass.test`,
    password: 'BombPass-Demo-2026!',
  });
  const login = await request(app).post('/api/v1/auth/login').send({
    school_id: schoolId,
    password: 'BombPass-Demo-2026!',
  });
  return { schoolId, token: login.body.token };
}

describe('Game session API', () => {
  test('requires at least 3 players before starting', async () => {
    const hostAuth = await (async () => {
      const res = await request(app).post('/api/v1/auth/login').send({ school_id: '2099-0001', password: 'BombPass-Demo-2026!' });
      return `Bearer ${res.body.token}`;
    })();

    const create = await request(app).post('/api/v1/sessions').set('Authorization', hostAuth).send({
      question_set_id: 1,
      duration_limit_minutes: 10,
      bomb_time_limit_seconds: 30,
    });
    expect(create.status).toBe(201);
    const code = create.body.session.join_code;

    const p1 = await registerAndLogin(1);
    const join = await request(app).post(`/api/v1/sessions/${code}/players`).set('Authorization', `Bearer ${p1.token}`).send({ nickname: 'PlayerOne' });
    expect(join.status).toBe(201);

    const start = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', hostAuth).send({ status: 'playing' });
    expect(start.status).toBe(409);
    expect(start.body.error.code).toBe('NOT_ENOUGH_PLAYERS');
  });

  test('plays a two-question session to completion', async () => {
    const hostAuth = await (async () => {
      const res = await request(app).post('/api/v1/auth/login').send({ school_id: '2099-0001', password: 'BombPass-Demo-2026!' });
      return `Bearer ${res.body.token}`;
    })();

    const create = await request(app).post('/api/v1/sessions').set('Authorization', hostAuth).send({
      question_set_id: 1,
      duration_limit_minutes: 10,
      bomb_time_limit_seconds: 30,
    });
    const code = create.body.session.join_code;

    const players = await Promise.all([registerAndLogin(2), registerAndLogin(3), registerAndLogin(4)]);
    for (const player of players) {
      const join = await request(app).post(`/api/v1/sessions/${code}/players`).set('Authorization', `Bearer ${player.token}`).send({ nickname: player.schoolId });
      expect(join.status).toBe(201);
    }

    const start = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', hostAuth).send({ status: 'playing' });
    expect(start.status).toBe(200);

    const question1 = await request(app).get(`/api/v1/sessions/${code}/question`);
    expect(question1.status).toBe(200);
    const q1Id = question1.body.question.question_id;
    const choiceId = question1.body.question.choices[1].choice_id;

    for (const player of players) {
      const answer = await request(app).post(`/api/v1/sessions/${code}/answers`).set('Authorization', `Bearer ${player.token}`).send({ question_id: q1Id, choice_id: choiceId });
      expect(answer.status).toBe(201);
    }

    const duplicate = await request(app).post(`/api/v1/sessions/${code}/answers`).set('Authorization', `Bearer ${players[0].token}`).send({ question_id: q1Id, choice_id: choiceId });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('ANSWER_ALREADY_SUBMITTED');

    const skip = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', hostAuth).send({ current_position: 3 });
    expect(skip.status).toBe(409);
    expect(skip.body.error.code).toBe('NOT_NEXT_QUESTION');

    const advance = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', hostAuth).send({ current_position: 2 });
    expect(advance.status).toBe(200);

    const question2 = await request(app).get(`/api/v1/sessions/${code}/question`);
    const q2Id = question2.body.question.question_id;
    const choice2Id = question2.body.question.choices[1].choice_id;
    for (const player of players) {
      const answer = await request(app).post(`/api/v1/sessions/${code}/answers`).set('Authorization', `Bearer ${player.token}`).send({ question_id: q2Id, choice_id: choice2Id });
      expect(answer.status).toBe(201);
    }

    const end = await request(app).patch(`/api/v1/sessions/${code}`).set('Authorization', hostAuth).send({ status: 'ended' });
    expect(end.status).toBe(200);
    expect(end.body.session.status).toBe('ended');

    const leaderboard = await request(app).get(`/api/v1/sessions/${code}/leaderboard`);
    expect(leaderboard.status).toBe(200);
    expect(leaderboard.body.leaderboard.length).toBeGreaterThanOrEqual(3);
    expect(leaderboard.body.leaderboard.every((player) => player.player_status === 'FINISHED')).toBe(true);
  });
});
