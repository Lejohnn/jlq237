const testAuth = async () => {
  try {
    console.log('🧪 Testing authentication...')
    
    // Test login
    console.log('1. Testing login...')
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@johnnylaqualite.com',
        password: 'admin123'
      })
    })
    
    console.log('Login status:', loginResponse.status)
    
    if (!loginResponse.ok) {
      const errorText = await loginResponse.text()
      console.error('Login failed:', errorText)
      return
    }
    
    const loginData = await loginResponse.json()
    console.log('✅ Login successful:', loginData.message)
    console.log('User:', loginData.user.email, '- Role:', loginData.user.role.name)
    
    // Test /me endpoint
    console.log('\n2. Testing /me endpoint...')
    const meResponse = await fetch('http://localhost:3000/api/auth/me', {
      method: 'GET',
      headers: {
        'Cookie': loginResponse.headers.get('set-cookie') || ''
      }
    })
    
    console.log('Me status:', meResponse.status)
    
    if (meResponse.ok) {
      const meData = await meResponse.json()
      console.log('✅ Me endpoint successful:', meData.user.email)
    } else {
      const errorText = await meResponse.text()
      console.error('Me endpoint failed:', errorText)
    }
    
    // Test logout
    console.log('\n3. Testing logout...')
    const logoutResponse = await fetch('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        'Cookie': loginResponse.headers.get('set-cookie') || ''
      }
    })
    
    console.log('Logout status:', logoutResponse.status)
    
    if (logoutResponse.ok) {
      const logoutData = await logoutResponse.json()
      console.log('✅ Logout successful:', logoutData.message)
    } else {
      const errorText = await logoutResponse.text()
      console.error('Logout failed:', errorText)
    }
    
    console.log('\n🎉 Authentication test completed!')
    
  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testAuth()










