import request from './request'

export function getEnvironmentReports(params) {
  return request({
    url: `/report/environment`,
    method: 'get',
    params
  })
}

export function getEnvironmentReport(date) {
  return request({
    url: `/report/environment/${date.format('yyyy-MM-dd')}`,
    method: 'get',
    responseType: 'blob'
  })
}

export function uploadEnvironmentReport(data) {
  let formData = new FormData();
  for(let key in data) {
    formData.append(key, data[key]);
  }
  return request({
    url: `/report/environment`,
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData
  })
}

export function removeEnvironmentReport(date) {
  return request({
    url: `/report/environment/${date.format('yyyy-MM-dd')}`,
    method: 'delete'
  })
}
