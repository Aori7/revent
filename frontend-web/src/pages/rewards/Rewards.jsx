import { Route, Routes } from 'react-router-dom';
import RewardsHome from './rewardsHome';
import MyRewards from './myRewards';
import MyPoints from './myPoints';
import RewardCatalog from './rewardCatalog';
import RewardDetails from './rewardDetails';
import RedemptionSuccess from './redemptionSuccess';
import EarnPoints from './earnPoints';
import '../../css/rewards/rewards.css';

export default function Rewards() {
  return (
    <Routes>
      <Route index element={<RewardsHome />} />
      <Route path="mine" element={<MyRewards />} />
      <Route path="points" element={<MyPoints />} />
      <Route path="catalog" element={<RewardCatalog />} />
      <Route path="voucher/:voucherId" element={<RewardDetails />} />
      <Route path="success" element={<RedemptionSuccess />} />
      <Route path="earn" element={<EarnPoints />} />
      <Route path="*" element={<RewardsHome />} />
    </Routes>
  );
}
