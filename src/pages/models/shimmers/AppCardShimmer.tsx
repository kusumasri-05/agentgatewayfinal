import { Grid } from "@tremor/react";
import CardShimmer from "./CardShimmer";

const AppCardShimmer = () => {
  return (
    <Grid numItemsSm={2} numItemsMd={3} numItemsLg={4} className="gap-4">
      {[...Array(4)].map((_, idx) => (
        <CardShimmer key={idx} />
      ))}
    </Grid>
  );
};

export default AppCardShimmer;