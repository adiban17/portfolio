"""The rules of ping pong from lib/pong.ts, line for line, so the agent trains on the website's own game.

Same table, paddles, serves, bounces and speeds, and the same order of operations, so a game
played here matches the TypeScript one number for number (parity.test.ts checks this).

The right paddle can be moved two ways:
  - by the stand-in from lib/pong.ts (their_move=None), with its 16-hit limit optional, or
  - by the agent (their_move = -6, 0 or +6), with no limit.
"""

TABLE_W, TABLE_H = 960, 240
PADDLE_W, PADDLE_H, YOUR_X, THEIR_X = 14, 64, 24, 922
BALL_RADIUS = 10
PADDLE_MAX = TABLE_H - PADDLE_H

TICKS_PER_SECOND = 60
POINTS_TO_WIN = 3
SERVE_SPEED = 6
SERVE_VY = (1.3, -1.3, 2.4, -2.4, 0.5)
SPEED_UP = 1.06
TOP_SPEED = 17
ANGLE_DIVISOR = 5
KEY_STEP = 8

STAND_IN_SPEED = 6
STAND_IN_AIM = 4
RALLY_LIMIT = 16

START_YOU, START_THEM = 88, 70

# The agent's paddle moves this far a tick (the same as the stand-in's top speed).
AGENT_STEP = 6

CENTRE_X, CENTRE_Y = TABLE_W / 2, TABLE_H / 2
YOUR_FACE = YOUR_X + PADDLE_W + BALL_RADIUS
THEIR_FACE = THEIR_X - BALL_RADIUS


class Game:
    """One game. `you` is the left paddle, `them` the right; both are top edges, 0 to PADDLE_MAX."""

    __slots__ = ("x", "y", "vx", "vy", "you", "them", "score_you", "score_them", "rally_hits", "serves", "over")

    def state(self):
        """Every number in the game, in a fixed order (used by the parity check)."""
        return [self.x, self.y, self.vx, self.vy, self.you, self.them,
                self.score_you, self.score_them, self.rally_hits, self.serves, int(self.over)]


def clamp_paddle(top):
    return max(0, min(PADDLE_MAX, top))


def _clamp_move(v, most):
    return max(-most, min(most, v))


def _serve(g, toward, serves):
    g.x = CENTRE_X
    g.y = CENTRE_Y
    g.vx = -SERVE_SPEED if toward == "you" else SERVE_SPEED
    g.vy = SERVE_VY[serves % len(SERVE_VY)]


def new_game(you=START_YOU):
    """A fresh game: the first serve comes to the left paddle."""
    g = Game()
    _serve(g, "you", 0)
    g.you = clamp_paddle(you)
    g.them = START_THEM
    g.score_you = g.score_them = 0
    g.rally_hits = 0
    g.serves = 1
    g.over = False
    return g


def _meets(y, top):
    return y > top - BALL_RADIUS and y < top + PADDLE_H + BALL_RADIUS


def _faster(vx):
    return min(TOP_SPEED, abs(vx) * SPEED_UP)


def stand_in_target(ball_y, other_top):
    """Where the stand-in wants its paddle's top edge: sends the ball away from the other player."""
    away = -1 if other_top + PADDLE_H / 2 < CENTRE_Y else 1
    return ball_y - PADDLE_H / 2 - away * STAND_IN_AIM


def step(g, your_top, their_move=None, rally_limit=RALLY_LIMIT):
    """One tick, changing `g` in place. Returns (hit, point): who hit the ball and who won a point, or None.

    their_move=None lets the stand-in move the right paddle, giving up after `rally_limit` hits
    (rally_limit=None: never). Otherwise their_move is how far the right paddle moves this tick.
    """
    if g.over:
        return None, None

    you = clamp_paddle(your_top)
    prev_x = g.x
    x, y, vx, vy = g.x, g.y, g.vx, g.vy
    x += vx
    y += vy

    # Walls.
    if y < BALL_RADIUS:
        y = BALL_RADIUS
        vy = abs(vy)
    elif y > TABLE_H - BALL_RADIUS:
        y = TABLE_H - BALL_RADIUS
        vy = -abs(vy)

    if their_move is None:
        tired = rally_limit is not None and g.rally_hits >= rally_limit
        them = g.them
        if not tired:
            them = clamp_paddle(them + _clamp_move(stand_in_target(y, you) - them, STAND_IN_SPEED))
    else:
        tired = False
        them = clamp_paddle(g.them + their_move)

    # Paddles.
    hit = None
    rally_hits = g.rally_hits
    if vx < 0 and prev_x >= YOUR_FACE and x < YOUR_FACE and _meets(y, you):
        vx = _faster(vx)
        vy = (y - you - PADDLE_H / 2) / ANGLE_DIVISOR
        x = YOUR_FACE
        rally_hits += 1
        hit = "you"
    elif vx > 0 and prev_x <= THEIR_FACE and x > THEIR_FACE and _meets(y, them) and not tired:
        vx = -_faster(vx)
        vy = (y - them - PADDLE_H / 2) / ANGLE_DIVISOR
        x = THEIR_FACE
        rally_hits += 1
        hit = "them"

    g.you, g.them = you, them

    # A miss: the ball is fully off the table.
    out_left = x < -2 * BALL_RADIUS
    out_right = x > TABLE_W + 2 * BALL_RADIUS
    if out_left or out_right:
        if out_left:
            g.score_them += 1
        else:
            g.score_you += 1
        g.over = g.score_you >= POINTS_TO_WIN or g.score_them >= POINTS_TO_WIN
        # The next serve goes to whoever just won the point.
        _serve(g, "them" if out_left else "you", g.serves)
        g.rally_hits = 0
        g.serves += 1
        return hit, ("them" if out_left else "you")

    g.x, g.y, g.vx, g.vy = x, y, vx, vy
    g.rally_hits = rally_hits
    return hit, None


def winner(g):
    if not g.over:
        return None
    return "you" if g.score_you > g.score_them else "them"
