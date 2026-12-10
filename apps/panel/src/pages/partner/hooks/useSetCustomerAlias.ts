import { useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { SET_AGENT_CUSTOMER_ALIAS_MUTATION } from "../../../api/partner-queries.js";
import { useToast } from "../../../components/Toast.js";

/**
 * Saves the agent's own name for a customer. The name shows in the customer list, the customer's
 * detail and the commission ledger, so those reads are refetched by operation name once it is
 * saved; a blank name clears it. This is the end of the line for the action: a failure is logged in
 * full and shown to the agent, and `setAlias` says it did not save so the dialog stays open with
 * what they typed.
 */
export function useSetCustomerAlias() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [mutate, { loading }] = useMutation(SET_AGENT_CUSTOMER_ALIAS_MUTATION, {
    refetchQueries: ["AgentCustomers", "AgentCustomer", "AgentCommissions"],
    awaitRefetchQueries: true,
  });
  async function setAlias(customerUserId: string, alias: string): Promise<boolean> {
    try {
      await mutate({ variables: { customerUserId, alias: alias.trim() } });
      return true;
    } catch (error) {
      console.error("[partner] saving the customer name failed", error);
      showToast(t("partner.alias.saveFailed"), "error");
      return false;
    }
  }
  return { setAlias, saving: loading };
}
