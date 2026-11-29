jest.mock('../../src/repositories/game-session.repository');
jest.mock('../../src/repositories/question.repository');
jest.mock('../../src/repositories/session-question-history.repository');
jest.mock('../../src/repositories/answer.repository');
jest.mock('../../src/models', () => {
  const transaction = { LOCK: { UPDATE: 'UPDATE' }, commit: jest.fn(), rollback: jest.fn() };
  return { sequelize: { transaction: jest.fn(async () => transaction) } };
});

const gameSessionRepository = require('../../src/repositories/game-session.repository');
const questionRepository = require('../../src/repositories/question.repository');
const sessionQuestionHistoryRepository = require('../../src/repositories/session-question-history.repository');
const answerRepository = require('../../src/repositories/answer.repository');
const { advancePosition, changeStatus } = require('../../src/services/game-session.service');

describe('advance window', () => {
  beforeEach(() => jest.clearAllMocks());

  test('early advance with unanswered players returns ANSWER_WINDOW_OPEN', async () => {
    const session = { status: 'playing', host_user_id: 1, session_id: 10, question_set_id: 1, current_position: 1, current_cycle_number: 1, current_question_id: 101, question_started_at: new Date() };
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    gameSessionRepository.update.mockResolvedValue({ ...session, current_position: 2 });
    questionRepository.listByQuestionSet.mockResolvedValue([{ question_id: 101 }, { question_id: 102 }]);
    questionRepository.findById.mockResolvedValue({ question_id: 101, time_limit_seconds: 30 });
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([{ player_id: 1, player_status: 'ACTIVE' }]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue(null);

    const user = { user_id: 1, role: 'HOST' };
    await expect(advancePosition('123456', 2, user)).rejects.toMatchObject({ code: 'ANSWER_WINDOW_OPEN' });
  });

  test('early advance after all answered succeeds', async () => {
    const session = { status: 'playing', host_user_id: 1, session_id: 10, question_set_id: 1, current_position: 1, current_cycle_number: 1, current_question_id: 101, question_started_at: new Date() };
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    gameSessionRepository.update.mockResolvedValue({ ...session, current_position: 2 });
    questionRepository.listByQuestionSet.mockResolvedValue([{ question_id: 101 }, { question_id: 102 }]);
    questionRepository.findById.mockResolvedValue({ question_id: 101, time_limit_seconds: 30 });
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5, displayed_at: new Date() });
    sessionQuestionHistoryRepository.createOccurrence.mockImplementation((v) => ({ displayed_at: v.displayed_at }));
    gameSessionRepository.listPlayers.mockResolvedValue([{ player_id: 1, player_status: 'ACTIVE' }]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue({ answer_id: 9 });

    const user = { user_id: 1, role: 'HOST' };
    await advancePosition('123456', 2, user);
    expect(gameSessionRepository.update).toHaveBeenCalled();
  });
});

describe('early host termination', () => {
  beforeEach(() => jest.clearAllMocks());

  test('does not create timeouts before deadline', async () => {
    const session = { status: 'playing', host_user_id: 1, session_id: 10, current_question_id: 101, question_started_at: new Date(), current_cycle_number: 1 };
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    gameSessionRepository.update.mockResolvedValue({ ...session, status: 'ended' });
    gameSessionRepository.finalizeActivePlayers.mockResolvedValue([1]);
    gameSessionRepository.findPlayersForFinalRanking.mockResolvedValue([]);
    gameSessionRepository.setFinalRanks.mockResolvedValue(null);
    questionRepository.findById.mockResolvedValue({ question_id: 101, time_limit_seconds: 30 });
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });

    const user = { user_id: 1, role: 'HOST' };
    await changeStatus('123456', 'ended', user);
    expect(answerRepository.createAnswer).not.toHaveBeenCalled();
  });
});
