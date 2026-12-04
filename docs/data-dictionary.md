# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-04, then described by hand.

### `answers`

One row per player answer to a specific question occurrence in a session. It records the selected choice, whether the answer was correct or timed out, and the server-measured elapsed time.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | PK | Primary key; one unique answer record. |
| `player_id` | integer | no |  | UNIQUE (uq_answers_player_occurrence); UNIQUE (uq_answers_player_question); FK REFERENCES players(player_id) ON DELETE CASCADE | The seated player who submitted the answer; deleting the player deletes their answers. |
| `occurrence_id` | integer | no |  | UNIQUE (uq_answers_player_occurrence); FK REFERENCES session_question_history(occurrence_id) | The specific displayed question occurrence being answered; unique together with player_id. |
| `choice_id` | integer | yes |  | FK REFERENCES choices(choice_id); CHECK (ck_answers_choice_id_timeout) | The selected choice; null only for a TIMEOUT answer, enforced by a check constraint. |
| `answer_status` | character varying(12) | no |  | CHECK (ck_answers_answer_status); CHECK (ck_answers_choice_id_timeout) | Outcome of the answer: CORRECT, INCORRECT, or TIMEOUT. |
| `elapsed_ms` | integer | no |  | CHECK (ck_answers_elapsed_ms) | Time in milliseconds from question display to submission; normal answers store the measured elapsed time, while timeout rows store the full question time limit. Must be zero or greater. |
| `submitted_at` | timestamp with time zone | no | `now()` |  | When the answer was recorded; timeout rows use the question deadline. |
| `question_id` | integer | no |  | FK REFERENCES questions(question_id); UNIQUE (uq_answers_player_question) | The question answered; part of the one-answer-per-player-per-question rule. |

### `choices`

The answer options belonging to a question. Each choice has a server-assigned zero-based index used to compare against questions.correct_index.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choice_id` | integer | no | auto number | PK | Primary key; one answer option. |
| `question_id` | integer | no |  | FK REFERENCES questions(question_id) ON DELETE CASCADE; UNIQUE (choices_question_id_choice_index_unique) | The question this option belongs to; deleting the question deletes its choices. |
| `choice_index` | smallint | no |  | UNIQUE (choices_question_id_choice_index_unique) | Zero-based position of the option within its question; unique per question and compared with questions.correct_index. |
| `text` | character varying(120) | no |  |  | The option text shown to players (up to 120 characters). |

### `exp_transactions`

Ledger of EXP awarded to a user for a game session. The schema currently records session-completion awards only, once per user, session, and reason.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `exp_transaction_id` | integer | no | auto number | PK | Primary key; one EXP ledger entry. |
| `user_id` | integer | no |  | UNIQUE (uq_exp_transactions_user_session_reason); FK REFERENCES users(user_id) | The user who received the EXP. |
| `session_id` | integer | no |  | UNIQUE (uq_exp_transactions_user_session_reason); FK REFERENCES game_sessions(session_id) | The game session that generated the award. |
| `amount` | integer | no | `5` | CHECK (ck_exp_transactions_amount) | EXP amount awarded; must be greater than zero. |
| `reason` | character varying(30) | no | `'SESSION_COMPLETION'` | UNIQUE (uq_exp_transactions_user_session_reason); CHECK (ck_exp_transactions_reason) | Reason for the award; the schema currently allows only SESSION_COMPLETION. |
| `awarded_at` | timestamp with time zone | no | `now()` |  | When the EXP was awarded. |

### `game_sessions`

A hosted game built from one question set. It stores the join code, lifecycle status, timing limits, and the pointers that track the current question and bomb state.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | PK | Primary key; one game session. |
| `host_user_id` | integer | no |  | FK REFERENCES users(user_id) | The user who created and hosts the session. |
| `question_set_id` | integer | no |  | FK REFERENCES question_sets(question_set_id) | The question set that supplies this session's questions. |
| `join_code` | character(6) | no |  | CHECK (game_sessions_join_code_check) | Six-digit numeric code players use to join; must match ^[1-9][0-9]{5}$ and is unique among waiting and playing sessions. |
| `status` | character varying(12) | no | `'waiting'` | CHECK (game_sessions_status_check) | Session lifecycle: waiting before start, playing while questions run, ended after completion. |
| `duration_limit_minutes` | smallint | no | `10` | CHECK (game_sessions_duration_limit_minutes_check) | Configured overall session duration in minutes; constrained to 5-15. |
| `bomb_time_limit_seconds` | smallint | no | `30` | CHECK (game_sessions_bomb_time_limit_seconds_check) | Configured bomb timer length in seconds; constrained to 20-60. |
| `session_end_reason` | character varying(20) | yes | `NULL` | CHECK (game_sessions_session_end_reason_check) | Why the session ended; null while active, otherwise last_player, duration_limit, or host_ended. The current service sets host_ended. |
| `bomb_holder_player_id` | integer | yes |  | FK REFERENCES players(player_id) | The player currently holding the bomb; null until bomb mechanics assign a holder. |
| `bomb_expires_at` | timestamp with time zone | yes |  |  | Deadline for the current bomb holder, if a bomb timer is active; nullable. |
| `current_question_id` | integer | yes |  | FK REFERENCES questions(question_id) | The question currently displayed in the session. |
| `current_cycle_number` | integer | no | `1` | CHECK (game_sessions_current_cycle_number_check) | Question cycle number, starting at 1 and constrained to at least 1. |
| `question_expires_at` | timestamp with time zone | yes |  |  | Stored deadline for the current question window; nullable. Timing is currently derived from question_started_at plus the question time limit. |
| `winner_player_id` | integer | yes |  | FK REFERENCES players(player_id) | The winning player, if a winner was determined; null for host-ended sessions. |
| `created_at` | timestamp with time zone | no | `now()` |  | When the session row was created. |
| `started_at` | timestamp with time zone | yes |  |  | When the host started the session and the first question was displayed. |
| `ended_at` | timestamp with time zone | yes |  |  | When the session ended. |
| `question_started_at` | timestamp with time zone | yes |  |  | When the current question was displayed; the answer window is measured from this timestamp. |
| `current_position` | integer | yes |  |  | One-based position of the current question within the question set; set to 1 on start and advanced one question at a time. |

### `penalties`

Penalty records attached to a player. The current schema supports the bomb_expiration reason, and the leaderboard uses the penalty count as a tie-breaker.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `penalty_id` | integer | no | auto number | PK | Primary key; one penalty record. |
| `player_id` | integer | no |  | FK REFERENCES players(player_id) ON DELETE CASCADE | The player who received the penalty; deleting the player deletes their penalties. |
| `reason` | character varying(40) | no | `'bomb_expiration'` | CHECK (ck_penalties_reason) | Why the penalty was recorded; the schema currently allows only bomb_expiration. |
| `created_at` | timestamp with time zone | no | `now()` |  | When the penalty was recorded. |

### `players`

A user's seat in one game session. It stores the in-game nickname, score, lifecycle and connection status, and the final placement for that session.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `player_id` | integer | no | auto number | PK | Primary key; one player seat in a session. |
| `session_id` | integer | no |  | FK REFERENCES game_sessions(session_id) ON DELETE CASCADE; UNIQUE (players_session_id_user_id_unique); UNIQUE (players_session_id_nickname_unique); UNIQUE (players_session_id_final_rank_unique) | The session this seat belongs to; deleting the session deletes its seats. |
| `user_id` | integer | no |  | FK REFERENCES users(user_id); UNIQUE (players_session_id_user_id_unique) | The account occupying the seat; unique per session so one user has one seat. |
| `nickname` | character varying(24) | no |  | UNIQUE (players_session_id_nickname_unique) | In-game display name chosen when joining; unique within the session. |
| `score` | integer | no | `0` | CHECK (players_score_check) | Current score, starting at 0 and never negative; correct answers add 10 points. |
| `player_status` | character varying(12) | no | `'JOINED'` | CHECK (players_player_status_check) | Gameplay state: JOINED, ACTIVE, ELIMINATED, FORFEITED, or FINISHED. |
| `connection_status` | character varying(12) | no | `'CONNECTED'` | CHECK (players_connection_status_check) | Presence state: CONNECTED or DISCONNECTED. |
| `joined_at` | timestamp with time zone | no | `now()` |  | When the player took the seat. |
| `last_seen_at` | timestamp with time zone | no | `now()` |  | Last time the player was marked seen, including rejoin. |
| `disconnected_at` | timestamp with time zone | yes |  |  | When the player was last marked disconnected; the current application does not set it to a non-null value, and rejoining clears it. |
| `eliminated_at` | timestamp with time zone | yes |  |  | When the player was eliminated, if applicable. |
| `forfeited_at` | timestamp with time zone | yes |  |  | When the player forfeited, if applicable. |
| `finished_at` | timestamp with time zone | yes |  |  | When the player finished the game; set when ACTIVE players are finalized at session end. |
| `final_rank` | integer | yes |  | UNIQUE (players_session_id_final_rank_unique); CHECK (players_final_rank_check) | Unique one-based placement within the session after finalization; null until ranked and must be greater than zero. |

### `question_sets`

A collection of questions and choices created and owned by a HOST or ADMIN user, optionally tagged with subject and grade level and given a cover image.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_set_id` | integer | no | auto number | PK | Primary key; one question set. |
| `owner_user_id` | integer | no |  | FK REFERENCES users(user_id) | The user who owns the set and may edit its nested questions; admins may also manage metadata. |
| `title` | character varying(120) | no |  |  | Human-readable set title (up to 120 characters). |
| `description` | text | yes |  |  | Optional longer description of the set. |
| `subject` | character varying(80) | yes | `NULL` |  | Optional subject label (up to 80 characters). |
| `grade_level` | character varying(40) | yes | `NULL` |  | Optional grade-level label (up to 40 characters). |
| `cover_path` | character varying(255) | yes |  |  | Optional bare filename of the uploaded cover image, such as `set-<id>-<uuid>.png`; the `/uploads/covers/` prefix is used only when serving the file and is not stored in this column. |

### `questions`

A multiple-choice or true/false question inside a question set, including the correct choice index and the per-question answer time limit.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | PK | Primary key; one question. |
| `question_set_id` | integer | no |  | FK REFERENCES question_sets(question_set_id) ON DELETE CASCADE | The set containing this question; deleting the set deletes its questions. |
| `text` | text | no |  |  | The question prompt shown to players. |
| `type` | character varying(20) | no | `'multiple_choice'` | CHECK (questions_type_check) | Question format: multiple_choice or true_false; defaults to multiple_choice. |
| `correct_index` | smallint | no |  | CHECK (questions_correct_index_check) | Zero-based index of the correct choice; must be zero or greater. |
| `time_limit_seconds` | smallint | no | `15` | CHECK (questions_time_limit_seconds_check) | Per-question answer window in seconds; constrained to 5-30. |

### `session_question_history`

One row per question shown in a session cycle. It gives each displayed question a stable occurrence ID that answers reference, and prevents the same question from appearing twice in a cycle.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `occurrence_id` | integer | no | auto number | PK | Primary key; stable identifier for one displayed question. |
| `session_id` | integer | no |  | FK REFERENCES game_sessions(session_id) ON DELETE CASCADE; UNIQUE (session_question_history_session_cycle_question_unique) | The session where the question was displayed; deleting the session deletes its history. |
| `cycle_number` | integer | no | `1` | UNIQUE (session_question_history_session_cycle_question_unique); CHECK (session_question_history_cycle_number_check) | Question cycle number, starting at 1 and constrained to at least 1. |
| `question_id` | integer | no |  | FK REFERENCES questions(question_id); UNIQUE (session_question_history_session_cycle_question_unique) | The question that was displayed. |
| `displayed_at` | timestamp with time zone | no | `now()` |  | When the question was shown; also used as the start of the answer window. |

### `users`

A person who can authenticate with the API. The role decides whether the account acts as a player, host, or administrator.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | Primary key; one account. |
| `school_id` | character varying(32) | no |  | UNIQUE (users_school_id_unique) | Unique school identifier used to log in. |
| `full_name` | character varying(120) | no |  |  | The account holder's full name. |
| `email` | character varying(254) | no |  | UNIQUE (users_email_unique) | Unique email address for the account. |
| `role` | character varying(12) | no | `'PLAYER'` | CHECK (users_role_check) | Authorization role: PLAYER, HOST, or ADMIN; new registrations are PLAYER. |
| `created_at` | timestamp with time zone | no | `now()` |  | When the account was created. |
| `password_hash` | character varying(60) | yes |  |  | Nullable bcrypt hash of the password; excluded from normal queries and loaded only by the login scope. |

### `voucher_catalog`

Reward vouchers that can be offered in exchange for EXP. Each voucher records its EXP cost, stock limit, and whether it is active.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `voucher_id` | integer | no | auto number | PK | Primary key; one catalog voucher. |
| `created_by` | integer | no |  | FK REFERENCES users(user_id) | The user who created the voucher entry. |
| `name` | character varying(100) | no |  |  | Voucher name shown to users (up to 100 characters). |
| `description` | text | yes |  |  | Optional description of the voucher. |
| `exp_cost` | integer | no | `100` | CHECK (ck_voucher_catalog_exp_cost) | EXP required to redeem the voucher; must be greater than zero. |
| `stock_limit` | integer | no | `0` | CHECK (ck_voucher_catalog_stock_limit) | Maximum redeemable stock; must be zero or greater (default 0). |
| `is_active` | boolean | no | `false` |  | Whether the voucher is currently offered; defaults to false. |
| `created_at` | timestamp with time zone | no | `now()` |  | When the voucher was created. |

### `voucher_redemptions`

A user's request to redeem a voucher, including the EXP cost captured at request time, its processing status, and the administrator who processed it.

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `redemption_id` | integer | no | auto number | PK | Primary key; one redemption request. |
| `user_id` | integer | no |  | FK REFERENCES users(user_id) | The user requesting the voucher. |
| `voucher_id` | integer | no |  | FK REFERENCES voucher_catalog(voucher_id) | The catalog voucher being redeemed. |
| `processed_by` | integer | yes |  | FK REFERENCES users(user_id) | The administrator who processed the request; null until processed. |
| `exp_cost_snapshot` | integer | no |  | CHECK (ck_voucher_redemptions_exp_cost_snapshot) | The voucher's EXP cost at request time; must be greater than zero. |
| `status` | character varying(12) | no | `'PENDING'` | CHECK (ck_voucher_redemptions_status) | Processing state: PENDING, APPROVED, REJECTED, ISSUED, or CANCELLED; defaults to PENDING. A partial unique index allows one PENDING request per user. |
| `requested_at` | timestamp with time zone | no | `now()` |  | When the redemption was requested. |
| `processed_at` | timestamp with time zone | yes |  |  | When the redemption was processed; null until then. |
