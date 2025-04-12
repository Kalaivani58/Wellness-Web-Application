import React, { useEffect, useState, useMemo } from "react";
import {Dialog,DialogTitle,IconButton,Box,Typography} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {ResponsiveContainer,Funnel,FunnelChart,LabelList,Cell} from "recharts";
import "./FunnelStagesAnalytics.scss";

const funnelStages = ["Awareness","Interest","Consideration","Intent","Evaluation","Purchase"];
const getRandomScore = () => Math.floor(Math.random() * 100) + 1;
const useStageColors = () => {return useMemo(() => ["#FF6B6B", "#FFB347", "#FFD700", "#6BCB77", "#4D96FF", "#9D4EDD" ],[]);};

const FunnelStagesAnalytics = ({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const [data, setData] = useState<{ name: string; score: number }[]>([]);
  const stageColors = useStageColors();

  useEffect(() => {
    if (open) {
      const scores = funnelStages.map((stage) => ({
        name: stage,
        score: getRandomScore()
      }));
      const sortedData = [...scores].sort((a, b) => b.score - a.score);
      setData(sortedData);
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ bgcolor: "#e53935", color: "#fff" }}>
        Funnel Analytics
        <IconButton onClick={onClose} className="close-btn" sx={{ color: "#fff", position: "absolute", top: 8, right: 8 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Box className="popup-content">
        <Typography variant="body1" className="chart-title">
          Prediction Scores by Stage
        </Typography>
        <ResponsiveContainer width="100%" height={400}>
          <FunnelChart width={400} height={400}>
            <Funnel dataKey="score" data={data} isAnimationActive>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={stageColors[index % stageColors.length]}
                />
              ))}
              <LabelList
                dataKey="name"
                position="inside"
                fill="#fff"
                stroke="none"
                content={({ x, y, index, width, height }) => {
                  const entry = data[index];
                  return (
                    <text
                      x={x! + width! / 2}
                      y={y! + height! / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#fff"
                      fontSize={14}
                      fontWeight={500}
                    >
                      {`${entry.name} - ${entry.score}%`}
                    </text>
                  );
                }}
              />
            </Funnel>
          </FunnelChart>
        </ResponsiveContainer>
      </Box>
    </Dialog>
  );
};

export default FunnelStagesAnalytics;
