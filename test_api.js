const fs = require('fs');
const API_URL = 'http://localhost:3000/api';

let outputLog = "";
function log(msg) {
  console.log(msg);
  outputLog += msg + '\n';
}

async function request(method, endpoint, body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }
  const response = await fetch(`${API_URL}${endpoint}`, options);
  return await response.json();
}

async function runTests() {
  log('--- CAMPUS FOOD ORDERING SYSTEM API TESTS ---\n');

  try {
    // 1. Create 3 Students
    log('1. Creating Students...');
    const students = [
      { name: 'Alice Smith', email: `alice.${Date.now()}@example.com`, faculty: 'Computer Science', year: 2 },
      { name: 'Bob Johnson', email: `bob.${Date.now()}@example.com`, faculty: 'Engineering', year: 3 },
      { name: 'Charlie Brown', email: `charlie.${Date.now()}@example.com`, faculty: 'Business', year: 1 }
    ];
    const createdStudents = [];
    for (const student of students) {
      const res = await request('POST', '/students', student);
      if (res.success) createdStudents.push(res.data);
    }
    log(`Created ${createdStudents.length} students.\n`);

    // 2. Create 5 Menu Items
    log('2. Creating Menu Items...');
    const menuItems = [
      { name: 'Cheeseburger', price: 500, category: 'Fast Food' },
      { name: 'Margherita Pizza', price: 1200, category: 'Italian' },
      { name: 'Caesar Salad', price: 700, category: 'Healthy' },
      { name: 'Orange Juice', price: 300, category: 'Beverages' },
      { name: 'Chocolate Cake', price: 400, category: 'Desserts' }
    ];
    const createdMenuItems = [];
    for (const item of menuItems) {
      const res = await request('POST', '/menu-items', item);
      if (res.success) createdMenuItems.push(res.data);
    }
    log(`Created ${createdMenuItems.length} menu items.\n`);

    // 3. Test Menu Items Search
    log('3. Testing Menu Items Search (name="pizza")...');
    const searchRes = await request('GET', '/menu-items?name=pizza');
    log(`Search results: ${searchRes.count} item(s) found. Name: ${searchRes.data[0]?.name}\n`);

    // 4. Create multiple orders
    log('4. Creating Orders...');
    const orders = [
      {
        student: createdStudents[0]._id,
        items: [
          { menuItem: createdMenuItems[0]._id, quantity: 2 }, // Cheeseburger x2 (1000)
          { menuItem: createdMenuItems[3]._id, quantity: 1 }  // Orange Juice x1 (300)
        ]
        // Total expected: 1300
      },
      {
        student: createdStudents[1]._id,
        items: [
          { menuItem: createdMenuItems[1]._id, quantity: 1 }, // Pizza x1 (1200)
          { menuItem: createdMenuItems[4]._id, quantity: 2 }  // Cake x2 (800)
        ]
        // Total expected: 2000
      },
      {
        student: createdStudents[0]._id,
        items: [
          { menuItem: createdMenuItems[2]._id, quantity: 1 }  // Salad x1 (700)
        ]
        // Total expected: 700
      }
    ];

    const createdOrders = [];
    for (const order of orders) {
      const res = await request('POST', '/orders', order);
      if (res.success) createdOrders.push(res.data);
    }
    log(`Created ${createdOrders.length} orders.\n`);
    for (let i = 0; i < createdOrders.length; i++) {
      log(`   Order ${i + 1} Total Price: ${createdOrders[i].totalPrice}`);
    }
    log('');

    // Update an order status
    log('5. Testing Order Update...');
    const updateRes = await request('PATCH', `/orders/${createdOrders[0]._id}/status`, { status: 'Preparing' });
    log(`Order status updated to: ${updateRes.data.status}\n`);

    // 6. Test Pagination
    log('6. Testing Order Pagination...');
    const pageRes = await request('GET', '/orders?page=1&limit=2');
    log(`Pagination: page ${pageRes.pagination.page}, limit ${pageRes.pagination.limit}, total items returned: ${pageRes.count}\n`);

    // 7. Verify Analytics Output
    log('7. Verifying Analytics Endpoints...');
    const spending = await request('GET', '/analytics/student-spending');
    log(`Student Spending:`);
    spending.data.slice(0, 3).forEach(s => log(`   ${s.studentName}: Spent ${s.totalSpent}`));

    // Alice (Student 0) spent 1300 + 700 = 2000
    // Bob (Student 1) spent 2000

    const topItems = await request('GET', '/analytics/top-items');
    log(`\nTop Items:`);
    topItems.data.slice(0, 3).forEach(i => log(`   ${i.itemName}: Sold ${i.totalQuantitySold}`));

    const dailyOrders = await request('GET', '/analytics/daily-orders');
    log(`\n Daily Orders:`);
    dailyOrders.data.slice(0, 2).forEach(d => log(`   ${d._id}: ${d.totalOrders} orders, Revenue: ${d.totalRevenue}`));

    const orderSummary = await request('GET', '/analytics/order-summary');
    log(`\nOrder Summary (Status Breakdown):`);
    orderSummary.data.forEach(s => log(`   ${s._id}: ${s.count}`));

    log('\n--- TESTS COMPLETED SUCCESSFULLY ---');
  } catch (err) {
    log(' Test failed: ' + err.message);
  }

  fs.writeFileSync('test_results.txt', outputLog, 'utf8');
}

runTests();
