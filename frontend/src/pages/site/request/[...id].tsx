import { Head } from "minista/head";
import type { GetStaticData } from "minista/types";
import SiteRequest from "@frontend/components/SiteRequest";

export const getStaticData: GetStaticData = async () => ({
  paths: { id: "" },
  props: {},
});

export default function SiteRequestRoute({ id }: { id?: string }) {
  return (
    <>
      <Head>
        <script type="module" src="/src/components/SiteRequest.tsx" />
      </Head>
      <SiteRequest id={id} />
    </>
  );
}
