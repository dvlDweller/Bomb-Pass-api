jest.mock('../../src/repositories/game-session.repository');
jest.mock('../../src/repositories/question.repository');
jest.mock('../../src/repositories/answer.repository');
jest.mock('../../src/repositories/session-question-history.repository');
jest.mock('../../src/models', () => {
  const transaction = { LOCK: { UPDATE: 'UPDATE' }, commit: jest.fn(), rollback: jest.fn() };
  return { sequelize: { transaction: jest.fn(async () => transaction) } };
});

const gameSessionRepository = require('../../src/repositories/game-session.repository');
const questionRepository = require('../../src/repositories/question.repository');
const answerRepository = require('../../src/repositories/answer.repository');
const sessionQuestionHistoryRepository = require('../../src/repositories/session-question-history.repository');
const { submitAnswer, reconcileExpiredAnswers } = require('../../src/services/answer.service');

function makeSession(overrides = {}) {
  return {
    status: 'playing',
    session_id: 10,
    current_question_id: 101,
    current_cycle_number: 1,
    question_started_at: new Date(Date.now() - 20000),
    ...overrides,
  };
}

function makeQuestion() {
  return { question_id: 101, correct_index: 1, time_limit_seconds: 10, choices: [{ choice_id: 2, choice_index: 1 }] };
}

describe('timeout reconciliation', () => {
  beforeEach(() => jest.clearAllMocks());

  test('does not create timeout before deadline', async () => {
    const session = makeSession({ question_started_at: new Date() });
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([{ player_id: 1, player_status: 'ACTIVE' }]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue(null);

    await reconcileExpiredAnswers(session, { LOCK: { UPDATE: 'UPDATE' } });
    expect(answerRepository.createAnswer).not.toHaveBeenCalled();
  });

  test('creates one TIMEOUT per unanswered active player after deadline', async () => {
    const startedAt = new Date(Date.now() - 20000);
    const session = makeSession({ question_started_at: startedAt });
    const deadline = new Date(startedAt.getTime() + 10000);
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([
      { player_id: 1, player_status: 'ACTIVE' },
      { player_id: 2, player_status: 'ACTIVE' },
    ]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue(null);
    answerRepository.createAnswer.mockResolvedValue({});

    await reconcileExpiredAnswers(session, { LOCK: { UPDATE: 'UPDATE' } });

    expect(answerRepository.createAnswer).toHaveBeenCalledTimes(2);
    const first = answerRepository.createAnswer.mock.calls[0][0];
    expect(first.choice_id).toBeNull();
    expect(first.answer_status).toBe('TIMEOUT');
    expect(first.elapsed_ms).toBe(10000);
    expect(first.submitted_at).toEqual(deadline);
  });

  test('skips players who already answered', async () => {
    const startedAt = new Date(Date.now() - 20000);
    const session = makeSession({ question_started_at: startedAt });
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([{ player_id: 1, player_status: 'ACTIVE' }]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue({ answer_id: 9 });

    await reconcileExpiredAnswers(session, { LOCK: { UPDATE: 'UPDATE' } });
    expect(answerRepository.createAnswer).not.toHaveBeenCalled();
  });

  test('skips non-ACTIVE players', async () => {
    const startedAt = new Date(Date.now() - 20000);
    const session = makeSession({ question_started_at: startedAt });
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([{ player_id: 1, player_status: 'ELIMINATED' }]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue(null);

    await reconcileExpiredAnswers(session, { LOCK: { UPDATE: 'UPDATE' } });
    expect(answerRepository.createAnswer).not.toHaveBeenCalled();
  });

  test('is idempotent', async () => {
    const startedAt = new Date(Date.now() - 20000);
    const session = makeSession({ question_started_at: startedAt });
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([{ player_id: 1, player_status: 'ACTIVE' }]);
    answerRepository.findByPlayerAndOccurrence
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ answer_id: 9 });
    answerRepository.createAnswer.mockResolvedValue({});

    await reconcileExpiredAnswers(session, { LOCK: { UPDATE: 'UPDATE' } });
    await reconcileExpiredAnswers(session, { LOCK: { UPDATE: 'UPDATE' } });
    expect(answerRepository.createAnswer).toHaveBeenCalledTimes(1);
  });

  test('does not increment scores', async () => {
    const startedAt = new Date(Date.now() - 20000);
    const session = makeSession({ question_started_at: startedAt });
    gameSessionRepository.findByJoinCode.mockResolvedValue(session);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([{ player_id: 1, player_status: 'ACTIVE' }]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue(null);
    answerRepository.createAnswer.mockResolvedValue({});

    await reconcileExpiredAnswers(session, { LOCK: { UPDATE: 'UPDATE' } });
    expect(answerRepository.createAnswer).toHaveBeenCalled();
    // no increment method exists on repository mock; ensure createAnswer payload has no points field
    const payload = answerRepository.createAnswer.mock.calls[0][0];
    expect(payload).not.toHaveProperty('points');
  });
});

describe('late submission', () => {
  beforeEach(() => jest.clearAllMocks());

  test('returns ANSWER_ALREADY_SUBMITTED after timeout', async () => {
    const startedAt = new Date(Date.now() - 20000);
    const player = { player_id: 1, player_status: 'ACTIVE' };
    const timeoutAnswer = { answer_id: 9, answer_status: 'TIMEOUT' };
    gameSessionRepository.findByJoinCode.mockResolvedValue(makeSession({ question_started_at: startedAt }));
    gameSessionRepository.findPlayerSeat.mockResolvedValue(player);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([player]);
    answerRepository.findByPlayerAndOccurrence
      .mockResolvedValueOnce(null)
      .mockResolvedValue(timeoutAnswer);
    answerRepository.createAnswer.mockResolvedValue(timeoutAnswer);

    const { sequelize } = require('../../src/models');
    const transaction = await sequelize.transaction();
    transaction.commit.mockClear();
    transaction.rollback.mockClear();

    await expect(submitAnswer('123456', { question_id: 101, choice_id: 2 }, { user_id: 1 }))
      .rejects.toMatchObject({ code: 'ANSWER_ALREADY_SUBMITTED' });

    expect(answerRepository.createAnswer).toHaveBeenCalled();
    expect(transaction.commit).toHaveBeenCalled();
    expect(transaction.rollback).not.toHaveBeenCalled();
  });

  test('invalid choice does not commit', async () => {
    const startedAt = new Date(Date.now() - 20000);
    const player = { player_id: 1, player_status: 'ACTIVE' };
    gameSessionRepository.findByJoinCode.mockResolvedValue(makeSession({ question_started_at: startedAt }));
    gameSessionRepository.findPlayerSeat.mockResolvedValue(player);
    questionRepository.findById.mockResolvedValue(makeQuestion());
    sessionQuestionHistoryRepository.findOccurrence.mockResolvedValue({ occurrence_id: 5 });
    gameSessionRepository.listPlayers.mockResolvedValue([player]);
    answerRepository.findByPlayerAndOccurrence.mockResolvedValue(null);

    const { sequelize } = require('../../src/models');
    const transaction = await sequelize.transaction();
    transaction.commit.mockClear();
    transaction.rollback.mockClear();

    await expect(submitAnswer('123456', { question_id: 101, choice_id: 999 }, { user_id: 1 }))
      .rejects.toMatchObject({ code: 'INVALID_CHOICE' });

    expect(transaction.commit).not.toHaveBeenCalled();
    expect(transaction.rollback).toHaveBeenCalled();
  });

});
