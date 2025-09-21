const mongoose = require('mongoose');
const Lesson = require('../models/Lesson');
const Category = require('../models/Category');

// Cấu hình kết nối MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elearning';

// Dữ liệu mẫu cho danh mục
const categories = [
  {
    name: 'Cơ bản',
    description: 'Các từ vựng cơ bản cho người mới học tiếng Anh',
    icon: '📚'
  },
  {
    name: 'Đời sống',
    description: 'Từ vựng liên quan đến cuộc sống hàng ngày',
    icon: '🏠'
  },
  {
    name: 'Du lịch',
    description: 'Từ vựng hữu ích khi đi du lịch',
    icon: '🌍'
  }
];

// Dữ liệu mẫu cho bài học
const lessons = [
  {
    title: 'Animals',
    description: '(Động vật)',
    icon: '🐾',
    vocabularies: [
      {
        word: 'Dog',
        meaning: 'Con chó',
        example: 'I have a pet dog named Max.',
        quiz: ['Con chó', 'Con mèo', 'Con thỏ', 'Con chuột']
      },
      {
        word: 'Cat',
        meaning: 'Con mèo',
        example: 'My cat likes to sleep all day.',
        quiz: ['Con chó', 'Con mèo', 'Con thỏ', 'Con chuột']
      },
      {
        word: 'Bird',
        meaning: 'Con chim',
        example: 'The bird is singing in the tree.',
        quiz: ['Con chim', 'Con cá', 'Con ong', 'Con bướm']
      },
      {
        word: 'Fish',
        meaning: 'Con cá',
        example: 'There are many colorful fish in the aquarium.',
        quiz: ['Con chim', 'Con cá', 'Con ong', 'Con bướm']
      },
      {
        word: 'Elephant',
        meaning: 'Con voi',
        example: 'The elephant is the largest land animal.',
        quiz: ['Con voi', 'Con hổ', 'Con sư tử', 'Con gấu']
      }
    ]
  },
  {
    title: 'Fruits',
    description: '(Hoa quả)',
    icon: '🍎',
    vocabularies: [
      {
        word: 'Apple',
        meaning: 'Quả táo',
        example: 'An apple a day keeps the doctor away.',
        quiz: ['Quả táo', 'Quả cam', 'Quả lê', 'Quả chuối']
      },
      {
        word: 'Banana',
        meaning: 'Quả chuối',
        example: 'Monkeys love to eat bananas.',
        quiz: ['Quả táo', 'Quả cam', 'Quả lê', 'Quả chuối']
      },
      {
        word: 'Orange',
        meaning: 'Quả cam',
        example: 'I like to drink fresh orange juice in the morning.',
        quiz: ['Quả táo', 'Quả cam', 'Quả lê', 'Quả chuối']
      },
      {
        word: 'Strawberry',
        meaning: 'Quả dâu tây',
        example: 'She made a delicious strawberry cake.',
        quiz: ['Quả dâu tây', 'Quả dâu đen', 'Quả kiwi', 'Quả nho']
      },
      {
        word: 'Watermelon',
        meaning: 'Quả dưa hấu',
        example: 'Watermelon is perfect on a hot summer day.',
        quiz: ['Quả dưa hấu', 'Quả dưa lưới', 'Quả dưa chuột', 'Quả dưa gang']
      }
    ]
  },
  {
    title: 'Transport',
    description: '(Phương tiện)',
    icon: '🚗',
    vocabularies: [
      {
        word: 'Car',
        meaning: 'Xe hơi',
        example: 'He drives his car to work every day.',
        quiz: ['Xe hơi', 'Xe đạp', 'Xe máy', 'Xe buýt']
      },
      {
        word: 'Bus',
        meaning: 'Xe buýt',
        example: 'I take the bus to school.',
        quiz: ['Xe hơi', 'Xe đạp', 'Xe máy', 'Xe buýt']
      },
      {
        word: 'Train',
        meaning: 'Tàu hỏa',
        example: 'The train arrives at the station at 10 AM.',
        quiz: ['Tàu hỏa', 'Tàu thủy', 'Máy bay', 'Tàu điện ngầm']
      },
      {
        word: 'Airplane',
        meaning: 'Máy bay',
        example: 'We traveled to Paris by airplane.',
        quiz: ['Tàu hỏa', 'Tàu thủy', 'Máy bay', 'Tàu điện ngầm']
      },
      {
        word: 'Bicycle',
        meaning: 'Xe đạp',
        example: 'Riding a bicycle is good exercise.',
        quiz: ['Xe hơi', 'Xe đạp', 'Xe máy', 'Xe buýt']
      }
    ]
  },
  {
    title: 'Family',
    description: '(Gia đình)',
    icon: '👨‍👩‍👧‍👦',
    vocabularies: [
      {
        word: 'Father',
        meaning: 'Bố/Cha',
        example: 'My father works in a bank.',
        quiz: ['Bố/Cha', 'Mẹ', 'Anh trai', 'Em trai']
      },
      {
        word: 'Mother',
        meaning: 'Mẹ',
        example: 'My mother is a teacher.',
        quiz: ['Bố/Cha', 'Mẹ', 'Chị gái', 'Em gái']
      },
      {
        word: 'Sister',
        meaning: 'Chị/Em gái',
        example: 'I have two sisters.',
        quiz: ['Anh trai', 'Em trai', 'Chị/Em gái', 'Bà']
      },
      {
        word: 'Brother',
        meaning: 'Anh/Em trai',
        example: 'My brother is older than me.',
        quiz: ['Anh/Em trai', 'Chị/Em gái', 'Cậu', 'Dì']
      },
      {
        word: 'Grandparent',
        meaning: 'Ông bà',
        example: 'I visit my grandparents every weekend.',
        quiz: ['Ông bà', 'Cô chú', 'Anh chị em', 'Cháu']
      }
    ]
  },
  {
    title: 'Work',
    description: '(Công việc)',
    icon: '💼',
    vocabularies: [
      {
        word: 'Doctor',
        meaning: 'Bác sĩ',
        example: 'The doctor examines patients at the hospital.',
        quiz: ['Bác sĩ', 'Y tá', 'Giáo viên', 'Kỹ sư']
      },
      {
        word: 'Teacher',
        meaning: 'Giáo viên',
        example: 'Our English teacher is very friendly.',
        quiz: ['Bác sĩ', 'Y tá', 'Giáo viên', 'Kỹ sư']
      },
      {
        word: 'Engineer',
        meaning: 'Kỹ sư',
        example: 'My brother works as a software engineer.',
        quiz: ['Bác sĩ', 'Y tá', 'Giáo viên', 'Kỹ sư']
      },
      {
        word: 'Lawyer',
        meaning: 'Luật sư',
        example: 'She is a lawyer who specializes in family law.',
        quiz: ['Luật sư', 'Thẩm phán', 'Cảnh sát', 'Nhà báo']
      },
      {
        word: 'Chef',
        meaning: 'Đầu bếp',
        example: 'The chef at this restaurant is famous for his pasta dishes.',
        quiz: ['Đầu bếp', 'Phục vụ', 'Thợ làm bánh', 'Người rửa chén']
      }
    ]
  }
];

// Hàm seed dữ liệu
const seedData = async () => {
  try {
    // Kết nối MongoDB
    console.log('Kết nối đến MongoDB tại:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Đã kết nối với MongoDB');

    // Xóa dữ liệu cũ
    await Category.deleteMany({});
    console.log('Đã xóa dữ liệu danh mục cũ');
    
    await Lesson.deleteMany({});
    console.log('Đã xóa dữ liệu bài học cũ');

    // Thêm dữ liệu danh mục mới
    const categoryDocuments = await Category.insertMany(categories);
    console.log(`Đã thêm ${categoryDocuments.length} danh mục`);

    // Gắn danh mục vào các bài học
    const categorizedLessons = lessons.map((lesson, index) => {
      // Phân bổ các bài học vào các danh mục
      const categoryId = categoryDocuments[index % categoryDocuments.length]._id;
      return {
        ...lesson,
        categoryId
      };
    });

    // Thêm dữ liệu bài học mới
    const lessonDocuments = await Lesson.insertMany(categorizedLessons);
    console.log(`Đã thêm ${lessonDocuments.length} bài học`);

    console.log('Seed dữ liệu hoàn tất');
    process.exit(0);
  } catch (error) {
    console.error('Lỗi khi seed dữ liệu:', error);
    process.exit(1);
  }
};

// Chạy hàm seed
seedData(); 