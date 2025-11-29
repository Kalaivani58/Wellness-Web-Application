import React, { useState } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Modal,
  Typography,
  IconButton,
  Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import searchGif from "../../../../../../assets/media/gif/search.gif";
import "./WalletHistory.scss";

interface PointsDetail {
  sno: number;
  triggerType: string;
  name: string;
  pointsAwarded: number;
  date: string;
}

interface RedemptionDetail {
  sno: number;
  redemptionType: string;
  name: string;
  pointsRedeemed: number;
  transactionDate: string;
  expiryDate: string;
  status: "Active" | "Redeemed" | "Expired";
}

interface Member {
  id: number;
  memberName: string;
  memberId: number;
  totalPointsAwarded: number;
  totalPointsRedeemed: number;
  balancePoints: number;
  pointsBreakdown: PointsDetail[];
  redemptionBreakdown: RedemptionDetail[];
}

const mockMembers: Member[] = [
  {
    id: 1,
    memberName: "Nithish",
    memberId: 848392,
    totalPointsAwarded: 250,
    totalPointsRedeemed: 250,
    balancePoints: 0,
    pointsBreakdown: [
      { sno: 1, triggerType: "10% Discount", name: "Class Discount", pointsAwarded: 100, date: "15-08-2025" },
      { sno: 2, triggerType: "Voucher", name: "Free Smoothie Voucher", pointsAwarded: 50, date: "15-08-2025" },
      { sno: 3, triggerType: "Free Session", name: "PT Trial Session", pointsAwarded: 100, date: "15-08-2025" },
    ],
    redemptionBreakdown: [
      { sno: 1, redemptionType: "10% Discount", name: "Class Discount", pointsRedeemed: 100, transactionDate: "20-08-2025", expiryDate: "20-09-2025", status: "Active" },
      { sno: 2, redemptionType: "Voucher", name: "Free Smoothie Voucher", pointsRedeemed: 50, transactionDate: "20-07-2025", expiryDate: "20-08-2025", status: "Redeemed" },
      { sno: 3, redemptionType: "Free Session", name: "PT Trial Session", pointsRedeemed: 100, transactionDate: "20-06-2025", expiryDate: "20-07-2025", status: "Expired" },
    ],
  },
  {
    id: 2,
    memberName: "Kalaivani",
    memberId: 848393,
    totalPointsAwarded: 100,
    totalPointsRedeemed: 50,
    balancePoints: 50,
    pointsBreakdown: [
      { sno: 1, triggerType: "Sign Up Bonus", name: "New Member Bonus", pointsAwarded: 100, date: "10-08-2025" },
    ],
    redemptionBreakdown: [
      { sno: 1, redemptionType: "Voucher", name: "Store Credit", pointsRedeemed: 50, transactionDate: "15-08-2025", expiryDate: "15-09-2025", status: "Active" },
    ],
  },
  {
    id: 3,
    memberName: "Mithun",
    memberId: 848394,
    totalPointsAwarded: 75,
    totalPointsRedeemed: 0,
    balancePoints: 75,
    pointsBreakdown: [
      { sno: 1, triggerType: "Referral", name: "Referred a Friend", pointsAwarded: 75, date: "12-08-2025" },
    ],
    redemptionBreakdown: [],
  },
];

interface PopupProps {
  member: Member | null;
  onClose: () => void;
}

const WalletHistoryPointsPopup: React.FC<PopupProps> = ({ member, onClose }) => {
  if (!member) {
    return null;
  }

  return (
    <Modal
      open={!!member}
      onClose={onClose}
      className="wallet_history_popup_modal"
    >
      <Box className="wallet_history_popup_outer_card">
        <Box className="wallet_history_popup_header">
          <Typography variant="h6" className="wallet_history_popup_title">
            Total Points Awarded – {member.memberName}
          </Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box className="wallet_history_popup_inner_card">
          <TableContainer>
            <Table className="wallet_history_points_table">
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Trigger Type</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Points Awarded</TableCell>
                  <TableCell>Date</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {member.pointsBreakdown.map((row) => (
                  <TableRow key={row.sno}>
                    <TableCell>{row.sno}</TableCell>
                    <TableCell>{row.triggerType}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.pointsAwarded}</TableCell>
                    <TableCell>{row.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Box className="wallet_history_popup_footer">
            <Button variant="outlined" onClick={onClose} className="wallet_history_cancel_button">
              Close
            </Button>
          </Box>
        </Box>


      </Box>
    </Modal>
  );
};

const WalletHistoryRedeemedPopup: React.FC<PopupProps> = ({ member, onClose }) => {
  if (!member) {
    return null;
  }

  return (
    <Modal
      open={!!member}
      onClose={onClose}
      className="wallet_history_redeemed_popup_modal"
    >
      <Box className="wallet_history_redeemed_popup_outer_card">
        <Box className="wallet_history_redeemed_popup_header">
          <Typography variant="h6" className="wallet_history_redeemed_popup_title">
            Total Points Redeemed – {member.memberName}
          </Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box className="wallet_history_redeemed_popup_inner_card">
          <TableContainer>
            <Table className="wallet_history_redeemed_points_table">
              <TableHead>
                <TableRow>
                  <TableCell>S.No</TableCell>
                  <TableCell>Redemption Type</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Points Redeemed</TableCell>
                  <TableCell>Transaction Date</TableCell>
                  <TableCell>Expiry Date</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {member.redemptionBreakdown.map((row) => {
                  let statusClassName = "";
                  switch (row.status) {
                    case "Active":
                      statusClassName = "status-active";
                      break;
                    case "Redeemed":
                      statusClassName = "status-redeemed";
                      break;
                    case "Expired":
                      statusClassName = "status-expired";
                      break;
                  }

                  return (
                    <TableRow key={row.sno}>
                      <TableCell>{row.sno}</TableCell>
                      <TableCell>{row.redemptionType}</TableCell>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.pointsRedeemed}</TableCell>
                      <TableCell>{row.transactionDate}</TableCell>
                      <TableCell>{row.expiryDate}</TableCell>
                      <TableCell>
                        <Box className="wallet_history_redeemed_status_cell">
                          <Box
                            className={`wallet_history_redeemed_status_circle ${statusClassName}`}
                          />
                          {row.status}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <Box className="wallet_history_redeemed_popup_footer">
            <Button variant="outlined" onClick={onClose} className="wallet_history_redeemed_cancel_button">
              Close
            </Button>
          </Box>
        </Box>


      </Box>
    </Modal>
  );
};

const WalletHistory: React.FC = () => {
  const [members] = useState<Member[]>(mockMembers);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [selectedRedeemedMember, setSelectedRedeemedMember] = useState<Member | null>(null);

  const filteredMembers = members.filter((member) =>
    member.memberName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePointsClick = (member: Member) => {
    setSelectedMember(member);
  };

  const handleClosePopup = () => {
    setSelectedMember(null);
  };

  const handleRedeemedClick = (member: Member) => {
    setSelectedRedeemedMember(member);
  };

  const handleCloseRedeemedPopup = () => {
    setSelectedRedeemedMember(null);
  };

  return (
    <Box className="wallet_history_card">
      <Box className="wallet_history_header">
        <TextField
          placeholder="Search"
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <img src={searchGif} alt="search" className="wallet_history_search_icon" />
              </InputAdornment>
            ),
            className: "wallet_history_search_field",
          }}
        />
      </Box>

      <TableContainer className="wallet_history_table_container">
        <Table stickyHeader aria-label="member points table">
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Member Name</TableCell>
              <TableCell>Member ID</TableCell>
              <TableCell>Total Points Awarded</TableCell>
              <TableCell>Total Points Redeemed</TableCell>
              <TableCell>Balance Points</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredMembers.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.id}</TableCell>
                <TableCell>
                  <Box className="wallet_history_member_cell">
                    <Avatar className="wallet_history_member_avatar">{row.memberName.charAt(0)}</Avatar>
                    {row.memberName}
                  </Box>
                </TableCell>
                <TableCell>{row.memberId}</TableCell>

                <TableCell
                  className="wallet_history_points_cell"
                  onClick={() => handlePointsClick(row)}
                >
                  {row.totalPointsAwarded}
                </TableCell>

                <TableCell
                  className="wallet_history_points_cell"
                  onClick={() => handleRedeemedClick(row)}
                >
                  {row.totalPointsRedeemed}
                </TableCell>
                <TableCell>{row.balancePoints}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <WalletHistoryPointsPopup
        member={selectedMember}
        onClose={handleClosePopup}
      />

      <WalletHistoryRedeemedPopup
        member={selectedRedeemedMember}
        onClose={handleCloseRedeemedPopup}
      />
    </Box>
  );
};

export default WalletHistory;