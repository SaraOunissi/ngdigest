import { GUARDS_METADATA } from '@nestjs/common/constants';
import { AdminGuard } from '../../../../common/guards/admin.guard.js';
import { AggregatorController } from './aggregator.controller.js';

describe('AggregatorController', () => {
  it('reserves the manual trigger to the admin (it spends paid SerpApi searches)', () => {
    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      AggregatorController.prototype.trigger,
    ) as unknown[] | undefined;

    expect(guards).toContain(AdminGuard);
  });

  it('runs the aggregation and confirms it', async () => {
    const aggregationService = {
      runAggregation: jest.fn().mockResolvedValue(undefined),
    };
    const controller = new AggregatorController(aggregationService as never);

    await expect(controller.trigger()).resolves.toEqual({
      message: 'Aggregation triggered successfully',
    });
    expect(aggregationService.runAggregation).toHaveBeenCalledTimes(1);
  });
});
