import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, IconButton, Box, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { ResponsiveContainer, Funnel, FunnelChart, LabelList } from "recharts";
import "./FunnelStagesAnalytics.scss";

const funnelStages = ["Awareness", "Interest", "Consideration", "Intent", "Evaluation", "Purchase"];

const getRandomScore = () => Math.floor(Math.random() * 100) + 1;

const FunnelStagesAnalytics = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [data, setData] = useState<{ name: string; score: number }[]>([]);

  useEffect(() => {
    if (open) {
      const fetchData = async () => {
        const scores = funnelStages.map(stage => ({ name: stage, score: getRandomScore() }));
        const sortedData = [...scores].sort((a, b) => b.score - a.score);
        setData(sortedData);
      };
      fetchData();
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        Funnel Analytics
        <IconButton onClick={onClose} className="close-btn">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Box className="popup-content">
        <Typography variant="body1" className="chart-title">Prediction Scores by Stage</Typography>
        <ResponsiveContainer width="100%" height={400}>
          <FunnelChart width={400} height={400}>
            <Funnel dataKey="score" data={data} isAnimationActive>
              <LabelList position="inside" fill="#fff" stroke="none" dataKey="name" />
            </Funnel>
          </FunnelChart>
        </ResponsiveContainer>
      </Box>
    </Dialog>
  );
};

export default FunnelStagesAnalytics;
