const axios = require('axios');

const api = axios.create({
  baseURL: 'http://192.168.1.252:5001/api',  // IP của máy tính trong mạng nội bộ
  headers: {
    'Content-Type': 'application/json'
  }
});

module.exports = api; 