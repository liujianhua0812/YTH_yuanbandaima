import request from './request'

/**
 * API 9.1
 * @param names
 * @returns {AxiosPromise}
 */
export function getWellsProduction(names = []) {
  return request({
    url: `/wells/production`,
    method: 'get',
    params: {
      name: names ? names.join(',') : ''
    }
  })
}

/**
 * API 9.2
 * @param count
 * @returns {AxiosPromise}
 */
export function getTopWells(count = 10, facility) {
  return request({
    url: `/wells/top`,
    method: 'get',
    params: {
      count,
      facility
    }
  })
}
export function getRealtimeWellStatus(wellTag){
  return request({
    url: `/wells/${wellTag}/status`,
    method: 'get',
    params: {
      wellTag
    }
  })
}
export function getWellSampleAnalysis(wellTag,date){
  return request({
    url: `/wells/${wellTag}/sample_analysis`,
    method: 'get',
    params: {
      wellTag,
      date
    }
  })
}
export function getWellEstimated_rates (wellTag,startDate,endDate){
  return request({
    url:`/wells/${wellTag}/estimated_rates?startDate=${startDate}&endDate=${endDate}`,
    method:'get',
  })
}

export function getWellsProductionCurve(wellTag,benchmark,startDate,endDate){
  return request({
    url:`/wells/${wellTag}/production?benchmark=${benchmark}&startDate=${startDate}&endDate=${endDate}`,
    method:'get',
  })
}
