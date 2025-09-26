
import  { useState, useMemo } from 'react';
import {
    Card,
    CardContent,
    Typography,
    Box,
    Select,
    MenuItem,
    FormControl,
    SelectChangeEvent,
} from '@mui/material';
import {
    // MoreVert as MoreVertIcon,
    Send as SendIcon,
    People as PeopleIcon,
} from '@mui/icons-material';
import './SurveyOverviewCard.scss';
import surveyover from "../../../../../../../src/assets/media/gif/surveyover.gif"

interface SurveyOverviewCardProps {
  branchId: number;
}

type CircularProgressBarProps = {
    percentage: number;
    color: string;
};

const CircularProgressBar = ({ percentage, color }: CircularProgressBarProps) => {

    const size = 130;
    const strokeWidth = 12;
    const center = size / 2;
    const radius = center - strokeWidth / 2;
    const innerRadius = radius - strokeWidth / 2 - 4; 
    const arcAngle = 270;
    const startAngle = -225;

    const angleToCoords = (angle: number, r: number) => {
        const rad = ((angle) * Math.PI) / 180;
        return {
            x: center + r * Math.cos(rad),
            y: center + r * Math.sin(rad),
        };
    };

    const mainArcEndAngle = startAngle + arcAngle;
    const mainArcStart = angleToCoords(startAngle, radius);
    const mainArcEnd = angleToCoords(mainArcEndAngle, radius);
    const largeArcFlag = arcAngle <= 180 ? "0" : "1";
    const mainPath = `M ${mainArcStart.x} ${mainArcStart.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${mainArcEnd.x} ${mainArcEnd.y}`;

    const innerArcStart = angleToCoords(startAngle, innerRadius);
    const innerArcEnd = angleToCoords(mainArcEndAngle, innerRadius);
    const innerDashedPath = `M ${innerArcStart.x} ${innerArcStart.y} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${innerArcEnd.x} ${innerArcEnd.y}`;

    const circumference = 2 * Math.PI * radius * (arcAngle / 360);
    const progressValue = (percentage / 100) * circumference;
    const progressDashArray = `${progressValue} ${circumference}`;

    const progressAngle = startAngle + (percentage / 100) * arcAngle;
    const indicatorPos = angleToCoords(progressAngle, radius);

    return (
        <Box className="progress-wrapper-sv">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <path d={mainPath} fill="none" stroke="#e6e6e6" strokeWidth={strokeWidth} strokeLinecap="round" />
             
                <path d={mainPath} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={progressDashArray} />
                <path d={innerDashedPath} fill="none" stroke="#a0a0a0" strokeWidth="1" strokeDasharray="3 5" />
          
                <circle cx={innerArcStart.x} cy={innerArcStart.y} r="4" fill={color} />
                <circle cx={innerArcEnd.x} cy={innerArcEnd.y} r="4" fill={color} />
                <circle cx={indicatorPos.x} cy={indicatorPos.y} r="4" fill="#000" />
                <text x="50%" y="42%" textAnchor="middle" dy=".3em" className="progress-label-sv">Survey</text>
                <text x="50%" y="55%" textAnchor="middle" dy=".3em" className="progress-label-sv">Response Rate</text>
                <text x="50%" y="75%" textAnchor="middle" dy=".3em" className="progress-percentage-sv">{`${Math.round(percentage)}%`}</text>
            </svg>
        </Box>
    );
};

const SurveyOverviewCard:React.FC<SurveyOverviewCardProps>= () => {

    const [surveyName, setSurveyName] = useState('membership');
    const [category, setCategory] = useState('customer');
    const surveyData = {
        requested: 500,
        received: 250,
    };
    const responseRate = useMemo(() => {
        if (surveyData.requested === 0) {
            return 0;
        }
        return (surveyData.received / surveyData.requested) * 100;
    }, [surveyData]);


    const progressBarColor = category === 'customer' ? '#3A86FF' : '#39D2FF';


    const handleSurveyNameChange = (event: SelectChangeEvent<string>) => {
        setSurveyName(event.target.value);
    };

    const handleCategoryChange = (event: SelectChangeEvent<string>) => {
        setCategory(event.target.value);
    };


    return (
        <Card className="survey-card-sv">
            <CardContent className="survey-card-content-sv">
                <Box className="card-header-sv">
                    <Box className="header-top-sv">
                        <Box className="header-title-sv">
                          <Box className="icon-container-action-sv">
              <img src={surveyover} alt="midnight icon" className="gif-icon-action" />
            </Box>
                            <Typography variant="h6" >Survey Overview</Typography>
                        </Box>
                        {/* <IconButton size="small"><MoreVertIcon /></IconButton> */}
                    </Box>
        
                    <Box className="filter-section-sv">
                        <FormControl size="small">
                            <Select value={surveyName} onChange={handleSurveyNameChange} className="select-input-sv">
                                <MenuItem value="membership">Membership</MenuItem>
                                <MenuItem value="pt_session">PT Session</MenuItem>
                                <MenuItem value="class">Class</MenuItem>
                                <MenuItem value="campaign">Campaign</MenuItem>
                                <MenuItem value="engagement_session">Engagement Session</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl size="small">
                            <Select value={category} onChange={handleCategoryChange} className="select-input-sv">
                                <MenuItem value="customer">Customer</MenuItem>
                                <MenuItem value="employee">Employee</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>
                </Box>

                <Box className="card-body-sv">
                    <Box className="left-column-sv">
                        <Box className="stats-section-sv">
                            <Box className="stat-item-sv">
                                <SendIcon className="stat-icon-sv" />
                                <Box className="stat-text-sv">
                                    <Typography variant="body2">Total Survey Requested</Typography>
                           
                                    <Typography variant="h6">{surveyData.requested}</Typography>
                                </Box>
                            </Box>
                            <Box className="stat-item-sv">
                                <PeopleIcon className="stat-icon-sv received-sv" />
                                <Box className="stat-text-sv">
                                    <Typography variant="body2">Total Survey Received</Typography>
                          
                                    <Typography variant="h6">{surveyData.received}</Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                    <Box className="right-column-sv">
                        <Box className="progress-container-sv">
                   
                            <CircularProgressBar percentage={responseRate} color={progressBarColor} />
                        </Box>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

export default SurveyOverviewCard;