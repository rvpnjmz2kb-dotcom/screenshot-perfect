import type {
  OrderAction,
  PaperOrderInput,
  PaperExecutionResult,
  PlacePaperOrder,
  PositionAction,
} from "./contracts";
import type { ExecutionProvider } from "./contracts";

export class PaperExecutionProvider implements ExecutionProvider {
  constructor(
    private readonly submit: PlacePaperOrder,
    private readonly close: PositionAction,
    private readonly cancel: OrderAction,
  ) {}

  placeOrder(input: PaperOrderInput): Promise<PaperExecutionResult> {
    return this.submit(input);
  }

  closePosition(positionId: string): Promise<PaperExecutionResult> {
    return this.close(positionId);
  }

  cancelOrder(orderId: string): Promise<PaperExecutionResult> {
    return this.cancel(orderId);
  }
}