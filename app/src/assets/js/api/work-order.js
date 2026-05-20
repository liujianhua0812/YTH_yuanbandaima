import request from './request'

/**
 * API 9.1
 * @param names
 * @returns {AxiosPromise}
 */
export function getWorkOrders(tag, location) {
  return request({
    url: `/work_orders`,
    method: 'get',
    params: {
      tag,
      location
    }
  })
}
