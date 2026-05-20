import request from './request'

export function getReports(params) {
  return request({
    url: `/report`,
    method: 'get',
    params
  })
}

export function getReport(date) {
  return request({
    url: `/report/${date.format('yyyy-MM-dd')}`,
    method: 'get',
    responseType: 'blob',
    headers: {
      getRaw: true
    }
  })
}

export function uploadReport(data) {
  let formData = new FormData();
  for(let key in data) {
    formData.append(key, data[key]);
  }
  return request({
    url: `/report`,
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData
  })
}

export function removeReport(date) {
  return request({
    url: `/report/${date.format('yyyy-MM-dd')}`,
    method: 'delete'
  })
}
