jest.mock('../../src/repositories/game-session.repository');
jest.mock('../../src/repositories/question.repository');
jest.mock('../../src/repositories/session-question-history.repository');
jest.mock('../../src/models', () => {
  const transaction = { LOCK: { UPDATE: 'UPDATE' }, commit: jest.fn(), rollback: jest.fn() };
  return { sequelize: { transaction: jest.fn(async () => transaction) } };
});

const gameSessionRepository = require('../../src/repositories/game-session.repository');
const questionRepository = require('../../src/repositories/question.repository');
const sessionQuestionHistoryRepository = require('../../src/repositories/session-question-history.repository');
const { changeStatus } = require('../../src/services/game-session.service');

describe('minimum players', () => {
  beforeEach(() => jest.clearAllMocks());

  for (const count of [0, 1, 2]) {
    test(`rejects start with ${count} players`, async () => {
      const session = { status: 'waiting', host_user_id: 1, session_id: 10, question_set_id: 1 };
      gameSessionRepository.findByJoinCode.mockResolvedValue(session);
      gameSessionRepository.countPlayers.mockResolvedValue(count);
      questionRepository.listByQuestionSet.mockResolvedValue([{ question_id: 42 }]);
      sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue(null);
      sessionQuestionHistoryRepository.createOccurrence.mockImplementation((v) => ({ displayed_at: v.displayed_at }));

      const user = { user_id: 1, role: 'HOST' };
      await expect(changeStatus('123456', 'playing', user)).rejects.toMatchObject({ code: 'NOT_ENOUGH_PLAYERS' });
      expect(gameSessionRepository.countPlayers).toHaveBeenCalledWith(10, { transaction: expect.any(Object) });
    });
  }

  test('starts with 3 players', async () => {
    const session = { status: 'waiting', host_user_id: 1, session_id: 10, question_set_id: 1 };
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    gameSessionRepository.countPlayers.mockResolvedValue(3);
    gameSessionRepository.update.mockResolvedValue({ ...session, status: 'playing' });
    gameSessionRepository.activateJoinedPlayers.mockResolvedValue([1]);
    questionRepository.listByQuestionSet.mockResolvedValue([{ question_id: 42 }]);
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue(null);
    sessionQuestionHistoryRepository.createOccurrence.mockImplementation((v) => ({ displayed_at: v.displayed_at }));

    const user = { user_id: 1, role: 'HOST' };
    await changeStatus('123456', 'playing', user);
    expect(gameSessionRepository.update).toHaveBeenCalled();
  });
});
