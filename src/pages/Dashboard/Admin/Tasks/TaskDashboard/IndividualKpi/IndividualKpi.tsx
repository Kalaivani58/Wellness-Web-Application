import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
// import MoreVertIcon from '@mui/icons-material/MoreVert';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import './IndividualKpi.scss';
import todo from "../../../../../../../src/assets/media/gif/to-do-list.gif"

interface IndividualKpiProps {
  branchId: number;
}

const kpiData = [
  { name: 'Kalaivani', value: 95, color: '#34c759', resolvedTasks: 18, avgTime: '2h', rating: 4.8 },
  { name: 'Maya Patel', value: 88, color: '#34c759', resolvedTasks: 15, avgTime: '2.5h', rating: 4.5 },
  { name: 'Nithesh', value: 80, color: '#a2d871', resolvedTasks: 12, avgTime: '3h', rating: 4.2 },
  { name: 'John Don', value: 72, color: '#a2d871', resolvedTasks: 11, avgTime: '3.1h', rating: 4.0 },
  { name: 'John Doe', value: 65, color: '#ffcc00', resolvedTasks: 10, avgTime: '3.5h', rating: 3.8 },
  { name: 'Jane Smith', value: 50, color: '#ff9500', resolvedTasks: 8, avgTime: '4h', rating: 3.5 },
  { name: 'Alex Ray', value: 40, color: '#ff3b30', resolvedTasks: 5, avgTime: '5h', rating: 3.2 },
  { name: 'Jane Smith', value: 50, color: '#ff9500', resolvedTasks: 8, avgTime: '4h', rating: 3.5 },
  { name: 'Jane Smith', value: 50, color: '#ff9500', resolvedTasks: 8, avgTime: '4h', rating: 3.5 },
  { name: 'Jane Smith', value: 50, color: '#ff9500', resolvedTasks: 8, avgTime: '4h', rating: 3.5 },
];

const IndividualKpi:React.FC<IndividualKpiProps> = () => {
  const [selectedKpi, setSelectedKpi] = useState<typeof kpiData[0] | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleKpiSelect = (data: typeof kpiData[0]) => {
    setSelectedKpi(data);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            if (kpiData[index]) {
              setSelectedKpi(kpiData[index]);
            }
          }
        });
      },
      {
        root: scrollContainerRef.current,
        threshold: 0.75,
      }
    );

    const container = scrollContainerRef.current;
    if (container) {
      Array.from(container.children).forEach((child) => observer.observe(child));
    }

    return () => {
      if (container) observer.disconnect();
    };
  }, []);

  return (
    <Card className="individual-kpi-card">
      <CardContent>
        <Box className="card-header-kpi">
          <Box className="card-title-section-kpi">
            <Box className="icon-container-action-kpi">
              <img src={todo} alt="midnight icon" className="gif-icon-action" />
            </Box>
            <Typography variant="h6" className="card-title-kpi">
              Individual KPI
            </Typography>
          </Box>
          {/* <IconButton size="small"><MoreVertIcon /></IconButton>         may be used for future */}
        </Box>

        <Typography color="text.secondary" className="total-tasks-kpi">
          Total Tasks : 200
        </Typography>

        <Box className="kpi-chart-container" ref={scrollContainerRef}>
          {kpiData.map((item, index) => (
            <Box
              key={index}
              data-index={index}
              className={`kpi-item ${selectedKpi?.name === item.name ? 'active' : ''}`}
              onClick={() => handleKpiSelect(item)}
            >
              <Typography variant="body2" className="kpi-label">
                {item.name}
              </Typography>
              <Box className="kpi-bar-bg">
                <Box
                  className="kpi-bar-fg"
                  style={
                    {
                      '--bar-width': `${item.value}%`,
                      '--bar-color': item.color,
                    } as React.CSSProperties
                  }
                />
              </Box>
            </Box>
          ))}
        </Box>

        <Box className="kpi-summary">
          {selectedKpi && (
            <>
              <Box className="summary-box">
                <Typography variant="body2">Resolved Tasks: {selectedKpi.resolvedTasks}</Typography>
              </Box>
              <Box className="summary-box">
                <Typography variant="body2">Avg time per task: {selectedKpi.avgTime}</Typography>
              </Box>
              <Box className="summary-box rating-box">
                <Typography variant="body2">Rating: {selectedKpi.rating}</Typography>
                <StarBorderIcon />
              </Box>
            </>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default IndividualKpi;
