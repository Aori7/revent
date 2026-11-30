import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ChevronRight,
  Pin,
  Gift,
  Info,
  ShieldCheck,
  Star
} from 'lucide-react';

import PageBanner from '../../components/common/PageBanner';
import {
  getPointsBalance,
  getRewardCatalog,
  getMyRewards
} from '../../services/rewardsApi';
import {
  MiniVoucher,
  CatalogTile,
  SectionTitle
} from '../../components/rewardUI';

// Put the accompanying rewards-home.css in src/css/rewards/.
import '../../css/rewards/rewards-home.css';

// Read-only adapter: keep the catalogue returned by your existing API unchanged.
// Confirm these field names against rewardsApi.js before final integration.
function asRewardGoal(reward, index) {
  const cost = Number(
    reward.pointsRequired ??
    reward.points_required ??
    reward.pointsCost ??
    reward.points ??
    reward.cost ??
    0
  );

  return {
    id: String(reward.id ?? reward.rewardCode ?? reward.reward_code ?? index),
    title: reward.title ?? reward.name ?? reward.label ?? `Reward ${index + 1}`,
    cost,
    active: reward.isActive !== false && reward.is_active !== false
  };
}

export default function RewardsHome() {
  const [points, setPoints] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  // A temporary UI selection, not a database-saved goal yet.
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [showPointsInfo, setShowPointsInfo] = useState(false);
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadRewards() {
      setLoading(true);
      setError(null);
      try {
        const [balanceData, catalogData, voucherData] = await Promise.all([
          getPointsBalance(),
          getRewardCatalog(),
          getMyRewards()
        ]);
        if (!active) return;
        setPoints(balanceData.pointsBalance);
        setCatalog(catalogData.rewards ?? []);
        setVouchers(voucherData.vouchers ?? []);
      } catch (err) {
        if (active) setError(err.message ?? 'Unable to load rewards.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRewards();
    return () => { active = false; };
  }, [retryCount]);

  const balance = Math.max(0, Number(points) || 0);

  const goalOptions = useMemo(() => (
    catalog
      .map(asRewardGoal)
      .filter(reward => reward.active && Number.isFinite(reward.cost) && reward.cost > 0)
      .sort((a, b) => a.cost - b.cost)
  ), [catalog]);

  // By default, show the cheapest reward not yet affordable.
  const nearestGoal = goalOptions.find(reward => reward.cost > balance) ?? goalOptions.at(-1);
  const currentGoal = goalOptions.find(reward => reward.id === selectedGoalId) ?? nearestGoal;
  const remaining = currentGoal ? Math.max(0, currentGoal.cost - balance) : 0;
  const progress = currentGoal ? Math.min(100, (balance / currentGoal.cost) * 100) : 0;
  // Every newly completed eligible learning card currently awards 10 demo points.
  const cardsToGoal = Math.ceil(remaining / 10);

  const availableVouchers = vouchers.filter(voucher =>
    voucher.status === 'available' &&
    voucher.expiresAt &&
    new Date(voucher.expiresAt).getTime() > Date.now()
  );


  return (
    <>
      <PageBanner
        title="Rewards"
        subtitle="Earn points, redeem rewards and build safer banking habits."
      />

      <main className="rw-page rw-home-page">
        <div className="rw-container">
          {loading ? (
            <div className="rw-empty-inline" role="status">Loading your rewards...</div>
          ) : error ? (
            <div className="rw-empty-inline" role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => setRetryCount(c => c + 1)}>
                Try again
              </button>
            </div>
          ) : (
            <>
              {/* Main balance + selected reward goal */}
              <section className="rw-goal-card" aria-label="My Points and Reward Goal">
                <div className="rw-goal-balance">
                  <div className="rw-goal-star" aria-hidden="true"><Star size={37}/></div>
                  <div className="rw-goal-balance-copy">
                    <h2>My Points</h2>
                    <div className="rw-goal-total">
                      <strong>{balance.toLocaleString()}</strong><span>pts</span>
                    </div>
                    <div className="rw-points-actions">
                      <Link to="/rewards/points" className="rw-history-link">
                        Points history <ChevronRight size={15} />
                      </Link>

                      <button
                        type="button"
                        className="rw-how-link"
                        aria-expanded={showPointsInfo}
                        aria-controls="rw-how-points-panel"
                        onClick={() => setShowPointsInfo(open => !open)}
                      >
                        <Info size={16} /> How points work
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rw-goal-progress-area">
                  {currentGoal ? (
                    <>
                      <div className="rw-goal-heading">
                        <span className="rw-goal-kicker">
                          {selectedGoalId ? 'YOUR REWARD GOAL' : 'CLOSEST REWARD'}
                        </span>
                        <span className="rw-goal-fraction">
                          {balance.toLocaleString()} / {currentGoal.cost.toLocaleString()} pts
                        </span>
                      </div>

                      <h2 className="rw-goal-reward-title">{currentGoal.title}</h2>

                      <div
                        className="rw-goal-track"
                        role="progressbar"
                        aria-label={`Progress towards ${currentGoal.title}`}
                        aria-valuemin={0}
                        aria-valuemax={currentGoal.cost}
                        aria-valuenow={Math.min(balance, currentGoal.cost)}
                      >
                        <div className="rw-goal-fill" style={{ width: `${progress}%` }}/>
                      </div>

                      <div className="rw-goal-footer">
                        <p className="rw-goal-remaining">
                          {remaining > 0 ? (
                            <>
                              <strong>{remaining.toLocaleString()} pts to go</strong>
                              <span> · about {cardsToGoal} learning {cardsToGoal === 1 ? 'card' : 'cards'}</span>
                            </>
                          ) : (
                            <strong>Goal reached! You have enough points.</strong>
                          )}
                        </p>
                        <button
                          type="button"
                          className="rw-pick-goal"
                          aria-expanded={showGoalPicker}
                          aria-controls="rw-reward-goal-picker"
                          onClick={() => setShowGoalPicker(open => !open)}
                        >
                          <Pin size={16} aria-hidden="true"/>
                          Pick a goal
                        </button>
                      </div>

                      {showGoalPicker && (
                        <div className="rw-goal-picker" id="rw-reward-goal-picker">
                          <label htmlFor="rw-goal-choice">Choose a reward to work towards</label>
                          <select
                            id="rw-goal-choice"
                            className="rw-goal-select"
                            value={selectedGoalId}
                            onChange={event => {
                              setSelectedGoalId(event.target.value);
                              setShowGoalPicker(false);
                            }}
                          >
                            <option value="">Automatically select closest reward</option>
                            {goalOptions.map(reward => (
                              <option key={reward.id} value={reward.id}>
                                {reward.title} ({reward.cost.toLocaleString()} pts)
                              </option>
                            ))}
                          </select>
                          <p>Choosing a goal does not reserve or spend your points.</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="rw-goal-no-catalog">
                      Reward goals will appear when rewards are available.
                    </p>
                  )}
                </div>
              </section>

              {showPointsInfo && (
                <aside className="rw-points-info" id="rw-how-points-panel">
                  <strong>How REVENT points work</strong>
                  <p>
                    Earn 10 points when completing an eligible new learning card and
                    5 points for an eligible readiness check. Redeeming a demo voucher
                    deducts points from your balance. Selecting a reward goal does not
                    reserve points or make a redemption.
                  </p>
                  <Link to="/rewards/points">View points history <ChevronRight size={16}/></Link>
                </aside>
              )}

              {/* Redeemed/available vouchers */}
              <section className="rw-section rw-home-vouchers">
                <SectionTitle path="/rewards/mine">My Rewards</SectionTitle>
                <p className="rw-home-section-subtitle">Your available vouchers are shown here.</p>
                <div className="rw-mini-vouchers">
                  {availableVouchers.length ? (
                    availableVouchers.slice(0, 3).map(voucher => (
                      <MiniVoucher
                        key={voucher.id}
                        voucher={voucher}
                        to={`/rewards/mine?voucher=${voucher.id}`}
                      />
                    ))
                  ) : (
                    <div className="rw-empty-inline rw-home-empty-vouchers">
                      <Gift size={23} aria-hidden="true"/>
                      <span>No available vouchers yet.</span>
                      <Link to="/rewards/catalog">Explore rewards →</Link>
                    </div>
                  )}
                </div>
              </section>

              {/* Earning activities */}
              <section className="rw-section rw-home-earn">
                <SectionTitle path="/rewards/earn">Earn Points</SectionTitle>
                <p className="rw-home-section-subtitle">Complete activities to learn, practise and earn points.</p>
                <div className="rw-earn-list">
                  <Link className="rw-earn-item" to="/education">
                    <span className="rw-earn-icon"><BookOpen size={24}/></span>
                    <span>
                      <strong>Complete a learning card</strong>
                      <small>Learn how to spot an AI-powered scam</small>
                    </span>
                    <span className="rw-earn-pill">+10 pts</span>
                    <ChevronRight size={18} aria-hidden="true"/>
                  </Link>
                  <Link className="rw-earn-item" to="/readiness">
                    <span className="rw-earn-icon"><ShieldCheck size={24}/></span>
                    <span>
                      <strong>Check your scam readiness</strong>
                      <small>Find out what to practise next</small>
                    </span>
                    <span className="rw-earn-pill">+5 pts</span>
                    <ChevronRight size={18} aria-hidden="true"/>
                  </Link>
                </div>
              </section>

              {/* Browse catalogue. Preserve the existing CatalogTile functionality. */}
              <section className="rw-section rw-redeem-preview">
                <SectionTitle path="/rewards/catalog">Redeem Rewards</SectionTitle>
                <p className="rw-home-section-subtitle">Use your points to unlock rewards.</p>
                <div className="rw-catalog-grid">
                  {catalog.slice(0, 4).map(reward => (
                    <CatalogTile key={reward.id} reward={reward} points={points}/>
                  ))}
                </div>
              </section>
            </>
          )}

          <p className="rw-demo-note">
            Rewards are provided for educational purposes only. No real vouchers or gift cards are issued.
          </p>
        </div>
      </main>
    </>
  );
}
