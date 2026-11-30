import { gatewayMockService } from '@/mocks/services/gatewayMockService';
import { gatewaySchema } from '@/schemas/gateway.schema';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import { httpClient } from '@/services/api/httpClient';
import { validateListResponse, validateResponse } from '@/services/api/responseValidator';
import { selectService } from '@/services/serviceFactory';

const realGatewayService = {
  async getGateways(options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.GATEWAYS, { signal: options.signal });
    return validateListResponse(gatewaySchema, res.data, 'gatewayService.getGateways');
  },
  async getGatewayById(gatewayId, options = {}) {
    const res = await httpClient.get(API_ENDPOINTS.GATEWAY_DETAIL(gatewayId), {
      signal: options.signal,
    });
    return validateResponse(gatewaySchema, res.data, 'gatewayService.getGatewayById');
  },
  async updateGateway(gatewayId, updates, options = {}) {
    const res = await httpClient.patch(API_ENDPOINTS.GATEWAY_DETAIL(gatewayId), updates, {
      signal: options.signal,
    });
    return validateResponse(gatewaySchema, res.data, 'gatewayService.updateGateway');
  },
};

export const gatewayService = selectService(gatewayMockService, realGatewayService);
