import { Col, Grid } from "@tremor/react";
import FaithfulnessChart from "./MockCharts/FaithfulnessChart";
import { mockEvaluationMetrics } from "../../data/mockData";
import SentimentChart from "./MockCharts/SentimentChart";
import DeclineChart from "./MockCharts/DeclineChart";
import PIIChart from "./MockCharts/PIIChart";
import AnswerLengthChart from "./MockCharts/AnswerLengthChart";
import TopicClassificationChart from "./MockCharts/TopicClassificationChart";

const EvaluationMetrics = () => {
  return (
    <div className="space-y-8">
      {/* Global Summary */}
      <div className="border border-b-4 rounded-xl p-4">
        <h2 className="text-lg font-semibold mb-2">Evaluation Summary</h2>
        <Grid numItems={2} className="gap-2 w-full">
          <Col numColSpan={1}>
            <FaithfulnessChart data={mockEvaluationMetrics} />
          </Col>
          <Col numColSpan={1}>
            <SentimentChart data={mockEvaluationMetrics} />
          </Col>
          <Col numColSpan={1}>
            <DeclineChart data={mockEvaluationMetrics} />
          </Col>
          <Col numColSpan={1}>
            <PIIChart data={mockEvaluationMetrics} />
          </Col>
          <Col numColSpan={1}>
            <AnswerLengthChart data={mockEvaluationMetrics} />
          </Col>
          <Col numColSpan={1}>
            <TopicClassificationChart data={mockEvaluationMetrics} />
          </Col>
        </Grid>
      </div>
    </div>
  );
};

export default EvaluationMetrics;
