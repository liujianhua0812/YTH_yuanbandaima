import request from './request'

export function getURSReports(params) {
  return request({
    url: `/report/urs`,
    method: 'get',
    params
  })
}

export function getURSReport(date) {
  return request({
    url: `/report/urs/${date.format('yyyy-MM-dd')}`,
    method: 'get',
    responseType: 'blob'
  })
}

export function uploadURSReport(data) {
  let formData = new FormData();
  for(let key in data) {
    formData.append(key, data[key]);
  }
  return request({
    url: `/report/urs`,
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data: formData
  })
}

export function removeURSReport(date) {
  return request({
    url: `/report/urs/${date.format('yyyy-MM-dd')}`,
    method: 'delete'
  })
}
