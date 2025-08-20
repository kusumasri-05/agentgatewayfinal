import { Grid, Card } from "@tremor/react";

const ConfiguredCardShimmer = () => {
  return (
    <Grid numItemsSm={2} numItemsMd={3} numItemsLg={4} className="gap-4">
      {[...Array(4)].map((_, idx) => (
        <Card key={idx} className="min-h-[220px] animate-pulse flex flex-col justify-between">
          <div className="h-8 w-8 rounded-full bg-gray-200 mb-3 mx-auto" />
          <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto mb-2" />
          <div className="h-3 bg-gray-100 rounded w-1/2 mx-auto mb-4" />
          <div className="h-3 bg-gray-100 rounded w-3/4 mx-auto mb-2" />
          <div className="h-8 w-24 bg-gray-200 rounded mx-auto mt-4" />
        </Card>
      ))}
    </Grid>
  );
};

export default ConfiguredCardShimmer;