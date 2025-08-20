import {
  Card,
  Col,
  DonutChart,
  Grid,
  Title,
  Table,
  TableHead,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
} from "@tremor/react";

export const TopProviderCard = ({ getProviderSpend }) => {
  return (
    <>
      <Card className="h-full">
        <div className="flex justify-between items-center mb-4">
          <Title>Spend by Provider</Title>
        </div>
        <Grid numItems={2}>
          <Col numColSpan={1}>
            <DonutChart
              className="mt-4 h-40"
              data={getProviderSpend()}
              index="provider"
              category="spend"
              valueFormatter={(value) => `${value.toFixed(2)}`}
              colors={["cyan"]}
            />
          </Col>
          <Col numColSpan={1}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Provider</TableHeaderCell>
                  <TableHeaderCell>Spend</TableHeaderCell>
                  <TableHeaderCell className="text-green-600">
                    Successful
                  </TableHeaderCell>
                  <TableHeaderCell className="text-red-600">
                    Failed
                  </TableHeaderCell>
                  <TableHeaderCell>Tokens</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {getProviderSpend()
                  .filter((provider) => provider.spend > 0)
                  .map((provider) => (
                    <TableRow key={provider.provider}>
                      <TableCell>{provider.provider}</TableCell>
                      <TableCell>
                        $
                        {provider.spend < 0.00001
                          ? "less than 0.00001"
                          : provider.spend.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-green-600">
                        {provider.successful_requests.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-red-600">
                        {provider.failed_requests.toLocaleString()}
                      </TableCell>
                      <TableCell>{provider.tokens.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Col>
        </Grid>
      </Card>
    </>
  );
};
