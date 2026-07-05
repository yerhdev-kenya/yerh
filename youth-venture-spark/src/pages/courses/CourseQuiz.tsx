import { Navigate, useParams } from "react-router-dom";

// The quiz now lives as a modal on the course page itself (see QuizDialog),
// so this route just forwards there and asks the page to open it.
export default function CourseQuiz() {
  const { id } = useParams();
  return <Navigate to={`/courses/${id}`} state={{ openQuiz: true }} replace />;
}
