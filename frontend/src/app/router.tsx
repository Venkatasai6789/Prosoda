import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import Dashboard from '../pages/Dashboard';
import Patients from '../pages/Patients';
import Assessments from '../pages/Assessments';
import Reports from '../pages/Reports';
import NewAssessment from '../pages/assessments/NewAssessment';
import AssessmentReview from '../pages/assessments/AssessmentReview';
import AssessmentDetails from '../pages/assessments/AssessmentDetails';
import AudioLaboratory from '../pages/assessments/AudioLaboratory';
import RecorderSession from '../pages/RecorderSession';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'patients',
        element: <Patients />,
      },
      {
        path: 'assessments',
        element: <Assessments />,
      },
      {
        path: 'assessments/new',
        element: <NewAssessment />,
      },
      {
        path: 'assessments/review',
        element: <AssessmentReview />,
      },
      {
        path: 'assessments/:assessmentId',
        element: <AssessmentDetails />,
      },
      {
        path: 'assessments/:assessmentId/laboratory',
        element: <AudioLaboratory />,
      },
      {
        path: 'recorder',
        element: <RecorderSession />,
      },
      {
        path: 'reports',
        element: <Reports />,
      },
    ],
  },
]);
