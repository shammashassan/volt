"use server";

import { getSessionUser, getErrorMessage } from "../auth-utils";
import { getGraphData, type GraphNode, type GraphLink, type GraphData } from "@/lib/queries/graph";

export type { GraphNode, GraphLink, GraphData };

export async function getGraphDataAction() {
  try {
    const user = await getSessionUser();
    const data = await getGraphData(user.id);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
