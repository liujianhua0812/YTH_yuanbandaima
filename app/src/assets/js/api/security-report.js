import request from './request'

export function getReports(params) {
  return request({
    url: `/report/security`,
    method: 'get',
    params
  })
}

export function uploadReport(data) {
  let formData = new FormData();
  for(let key in data) {
    formData.append(key, data[key]);
  }
  return request({
    url: `/report/security/import`,
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData
  })
}

export function removeReport(recordId) {
  return request({
    url: `/report/security/${recordId}`,
    method: 'delete',
  })
}
