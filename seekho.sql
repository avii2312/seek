-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 12, 2026 at 06:36 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `seekho`
--

-- --------------------------------------------------------

--
-- Table structure for table `conversation`
--
DROP TABLE IF EXISTS `conversation`;

CREATE TABLE `conversation` (
  `id` varchar(191) NOT NULL,
  `user1_id` varchar(191) NOT NULL,
  `user2_id` varchar(191) NOT NULL,
  `last_message_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `conversation`
--

INSERT INTO `conversation` (`id`, `user1_id`, `user2_id`, `last_message_at`, `created_at`, `updated_at`) VALUES
('cmlgg84gx0007vfzgua9gj85u', 'cmlgfqzaq000nvf2kdwhfl5xx', 'cmlgfscfx000qvf2ki8hktznn', NULL, '2026-02-10 10:19:10.881', '2026-02-10 10:19:10.881'),
('cmlgga0xj000bvfzgegrk48xt', 'cmlg61hy30000vfx0a7hry4o6', 'cmlgfscfx000qvf2ki8hktznn', NULL, '2026-02-10 10:20:39.608', '2026-02-10 10:20:39.608'),
('cmlgga3xe000fvfzg1bhn2rz9', 'cmlg61hy30000vfx0a7hry4o6', 'cmlgfqzaq000nvf2kdwhfl5xx', '2026-02-10 10:58:13.318', '2026-02-10 10:20:43.491', '2026-02-10 10:58:13.320');

-- --------------------------------------------------------

--
-- Table structure for table `learnskill`
--
DROP TABLE IF EXISTS `learnskill`;

CREATE TABLE `learnskill` (
  `id` varchar(191) NOT NULL,
  `level` varchar(20) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `skill_id` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `learnskill`
--

INSERT INTO `learnskill` (`id`, `level`, `user_id`, `skill_id`, `created_at`) VALUES
('cmlg5xdy6000rvfq8tsbc9j0l', 'Beginner', 'cmlg5xdrg000jvfq8bw9se0t5', 'cmlg5xd3g0000vfq8l54omozd', '2026-02-10 05:30:53.623'),
('cmlg5xdy6000svfq8weojwlva', 'Beginner', 'cmlg5xdrg000jvfq8bw9se0t5', 'cmlg5xd7a0005vfq84qxswzhz', '2026-02-10 05:30:53.622'),
('cmlg5xe1n000yvfq8j7jmjuxp', 'Beginner', 'cmlg5xdrg000kvfq8doserl9b', 'cmlg5xdcv000gvfq8j7g3se8x', '2026-02-10 05:30:53.791'),
('cmlg5xe2k0013vfq8nd3905lx', 'Beginner', 'cmlg5xdrg000lvfq8cd5n35j3', 'cmlg5xda3000cvfq8tdptjem7', '2026-02-10 05:30:53.791'),
('cmlg5xe2k0014vfq89a743m0d', 'Beginner', 'cmlg5xdrg000mvfq8v73sd2su', 'cmlg5xdcv000gvfq8j7g3se8x', '2026-02-10 05:30:53.792'),
('cmlg5xe3p0018vfq8gkb3exqn', 'Beginner', 'cmlg5xdrg000mvfq8v73sd2su', 'cmlg5xdcv000hvfq8ty88zstz', '2026-02-10 05:30:53.792'),
('cmlg5xe61001gvfq8v6zlnsbh', 'Beginner', 'cmlg5xdrg000kvfq8doserl9b', 'cmlg5xd3g0000vfq8l54omozd', '2026-02-10 05:30:53.792'),
('cmlg5xe70001ivfq8prmnvuk4', 'Beginner', 'cmlg5xdrg000lvfq8cd5n35j3', 'cmlg5xd7a0005vfq84qxswzhz', '2026-02-10 05:30:53.792'),
('cmlgej7ej000cvf2kv0wc95cs', 'Beginner', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xdcv000gvfq8j7g3se8x', '2026-02-10 09:31:48.667'),
('cmlgej7fm000evf2kjq0gp6no', 'Beginner', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xd3g0000vfq8l54omozd', '2026-02-10 09:31:48.706'),
('cmlgej7gi000gvf2kasof7806', 'Beginner', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xd4i0002vfq8v3pyppgn', '2026-02-10 09:31:48.739');

-- --------------------------------------------------------

--
-- Table structure for table `match`
--
DROP TABLE IF EXISTS `match`;

CREATE TABLE `match` (
  `id` varchar(191) NOT NULL,
  `liker_id` varchar(191) NOT NULL,
  `likee_id` varchar(191) NOT NULL,
  `is_mutual` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `match`
--

INSERT INTO `match` (`id`, `liker_id`, `likee_id`, `is_mutual`, `created_at`) VALUES
('cmlg7p1vg0003vf60a25ny6sm', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xdrg000jvfq8bw9se0t5', 0, '2026-02-10 06:20:24.124'),
('cmlgek2zv000ivf2kv59n6ouy', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xdrg000kvfq8doserl9b', 0, '2026-02-10 09:32:29.611'),
('cmlgft6e6000uvf2kiob6bzh5', 'cmlgfscfx000qvf2ki8hktznn', 'cmlgfqzaq000nvf2kdwhfl5xx', 1, '2026-02-10 10:07:33.534'),
('cmlgft8y3000wvf2khhppiov7', 'cmlgfscfx000qvf2ki8hktznn', 'cmlg61hy30000vfx0a7hry4o6', 1, '2026-02-10 10:07:36.843'),
('cmlgg7wae0001vfzglsbjv3ti', 'cmlgfqzaq000nvf2kdwhfl5xx', 'cmlg61hy30000vfx0a7hry4o6', 1, '2026-02-10 10:19:00.235'),
('cmlgg82on0003vfzgvp43558a', 'cmlgfqzaq000nvf2kdwhfl5xx', 'cmlg5xdqd000ivfq8xrykykam', 0, '2026-02-10 10:19:08.567'),
('cmlgg84el0005vfzg6xzps9o8', 'cmlgfqzaq000nvf2kdwhfl5xx', 'cmlgfscfx000qvf2ki8hktznn', 1, '2026-02-10 10:19:10.797'),
('cmlgga0wd0009vfzgzzia1wxy', 'cmlg61hy30000vfx0a7hry4o6', 'cmlgfscfx000qvf2ki8hktznn', 1, '2026-02-10 10:20:39.566'),
('cmlgga3wm000dvfzg5njn27fq', 'cmlg61hy30000vfx0a7hry4o6', 'cmlgfqzaq000nvf2kdwhfl5xx', 1, '2026-02-10 10:20:43.462');

-- --------------------------------------------------------

--
-- Table structure for table `message`
--
DROP TABLE IF EXISTS `message`;

CREATE TABLE `message` (
  `id` varchar(191) NOT NULL,
  `conversation_id` varchar(191) NOT NULL,
  `sender_id` varchar(191) NOT NULL,
  `content` text NOT NULL,
  `message_type` varchar(20) NOT NULL DEFAULT 'text',
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `read_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `message`
--

INSERT INTO `message` (`id`, `conversation_id`, `sender_id`, `content`, `message_type`, `is_read`, `read_at`, `created_at`) VALUES
('cmlggye8j000nvfzg80d3z7zp', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'Hi! I\'d like to learn your skill from you.', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:39:36.596'),
('cmlggye8o000pvfzg7x9l35qu', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'Hi! I\'d like to learn your skill from you.', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:39:36.600'),
('cmlgh0etb000rvfzg4w8ddob2', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'Hi! I\'d like to learn your skill from you.', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:41:10.656'),
('cmlgh0f1v000tvfzgvleasoro', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'Hi! I\'d like to learn your skill from you.', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:41:10.963'),
('cmlgh0iz1000vvfzgm16nviov', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'test', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:41:16.045'),
('cmlgh0iz4000xvfzgrf3yu8zz', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'test', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:41:16.048'),
('cmlgh31la000zvfzgk4o89cr4', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'Hi! I\'d like to learn your skill from you.', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:43:13.486'),
('cmlgh31lf0011vfzgpfejjz6c', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'Hi! I\'d like to learn your skill from you.', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:43:13.491'),
('cmlgh35460013vfzg4detueov', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'testt', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:43:18.054'),
('cmlgh354d0015vfzgdu2i7kzr', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlgfqzaq000nvf2kdwhfl5xx', 'testt', 'text', 1, '2026-02-10 10:43:31.207', '2026-02-10 10:43:18.061'),
('cmlgh3iv70017vfzgth9hldcc', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlg61hy30000vfx0a7hry4o6', 'omg', 'text', 1, '2026-02-10 10:47:01.981', '2026-02-10 10:43:35.875'),
('cmlgh3ivh0019vfzgr716304b', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlg61hy30000vfx0a7hry4o6', 'omg', 'text', 1, '2026-02-10 10:47:01.981', '2026-02-10 10:43:35.885'),
('cmlghmbuk001jvfzgfa074byx', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlg61hy30000vfx0a7hry4o6', 'test', 'text', 1, '2026-02-10 10:58:20.010', '2026-02-10 10:58:13.244'),
('cmlghmbuo001lvfzgds2fq4ei', 'cmlgga3xe000fvfzg1bhn2rz9', 'cmlg61hy30000vfx0a7hry4o6', 'test', 'text', 1, '2026-02-10 10:58:20.010', '2026-02-10 10:58:13.248');

-- --------------------------------------------------------

--
-- Table structure for table `refreshtoken`
--
DROP TABLE IF EXISTS `refreshtoken`;

CREATE TABLE `refreshtoken` (
  `id` varchar(191) NOT NULL,
  `token` varchar(500) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `expires_at` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `refreshtoken`
--

INSERT INTO `refreshtoken` (`id`, `token`, `user_id`, `expires_at`, `created_at`) VALUES
('cmlg5xr09001wvfq82q5a3w30', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWxnNXhkcWQwMDBpdmZxOHhyeWt5a2FtIiwiaWF0IjoxNzcwNzAxNDcwLCJleHAiOjE3NzEzMDYyNzB9.MMGYLR6jlc4IxTnMppZ9gDR_x-eWH8nTXGwx_EIymCA', 'cmlg5xdqd000ivfq8xrykykam', '2026-02-17 05:31:10.711', '2026-02-10 05:31:10.713'),
('cmlg8c2kh0005vf60f43h4pbl', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWxnNjFoeTMwMDAwdmZ4MGE3aHJ5NG82IiwiaWF0IjoxNzcwNzA1NDk4LCJleHAiOjE3NzEzMTAyOTh9.J5U-lGfhrW0ArdjxBO3FwY_-bIncu87etidQoCf6QV8', 'cmlg61hy30000vfx0a7hry4o6', '2026-02-17 06:38:18.111', '2026-02-10 06:38:18.113'),
('cmlghhwza001dvfzgryjpfqv3', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWxnZnF6YXEwMDBudmYya2R3aGZsNXh4IiwiaWF0IjoxNzcwNzIwODg3LCJleHAiOjE3NzEzMjU2ODd9.d5S9aekPnWBjOLCzJa8sBY6rmW7_Zo9hosiDVEv8d_k', 'cmlgfqzaq000nvf2kdwhfl5xx', '2026-02-17 10:54:47.349', '2026-02-10 10:54:47.351');

-- --------------------------------------------------------

--
-- Table structure for table `reward`
--
DROP TABLE IF EXISTS `reward`;

CREATE TABLE `reward` (
  `id` varchar(191) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(500) NOT NULL,
  `cost` int(11) NOT NULL,
  `icon` varchar(10) NOT NULL,
  `available` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reward`
--

INSERT INTO `reward` (`id`, `name`, `description`, `cost`, `icon`, `available`, `created_at`, `updated_at`) VALUES
('cmlg5xee8001pvfq8c7iiwet2', 'Canva Premium', '1 month of Canva Premium', 450, '🎨', 1, '2026-02-10 05:30:54.368', '2026-02-10 05:30:54.368'),
('cmlg5xee8001qvfq8u3ccc4ky', 'AirPods Case', 'Enter to win AirPods case', 300, '🎧', 1, '2026-02-10 05:30:54.368', '2026-02-10 05:30:54.368'),
('cmlg5xee8001rvfq81s1b6kq9', 'Tech Keyboard', 'Enter to win RGB keyboard', 800, '⌨️', 1, '2026-02-10 05:30:54.368', '2026-02-10 05:30:54.368'),
('cmlg5xee8001svfq8cojyvtx6', 'Notion Pro', '1 month of Notion Pro', 500, '📝', 1, '2026-02-10 05:30:54.368', '2026-02-10 05:30:54.368'),
('cmlg5xee9001tvfq860jicq1i', 'iPad Stand', 'Enter to win iPad stand', 600, '📱', 1, '2026-02-10 05:30:54.369', '2026-02-10 05:30:54.369'),
('cmlg5xegd001uvfq8rxhtpior', 'Spotify Premium', '1 month of Spotify Premium', 400, '🎵', 1, '2026-02-10 05:30:54.369', '2026-02-10 05:30:54.369');

-- --------------------------------------------------------

--
-- Table structure for table `rewardclaim`
--
DROP TABLE IF EXISTS `rewardclaim`;

CREATE TABLE `rewardclaim` (
  `id` varchar(191) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `reward_id` varchar(191) NOT NULL,
  `claimed_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `session`
--
DROP TABLE IF EXISTS `session`;

CREATE TABLE `session` (
  `id` varchar(191) NOT NULL,
  `skill_taught` varchar(100) NOT NULL,
  `skill_learned` varchar(100) NOT NULL,
  `date` datetime(3) NOT NULL,
  `duration` int(11) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'scheduled',
  `karma_earned` int(11) NOT NULL DEFAULT 0,
  `teacher_id` varchar(191) NOT NULL,
  `learner_id` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `meet_link` varchar(500) DEFAULT NULL,
  `meet_event_id` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `session`
--

INSERT INTO `session` (`id`, `skill_taught`, `skill_learned`, `date`, `duration`, `status`, `karma_earned`, `teacher_id`, `learner_id`, `created_at`, `updated_at`, `meet_link`, `meet_event_id`) VALUES
('cmlg5xeai001mvfq84vr6czmg', 'Math', 'Spanish Conversation', '2024-01-25 00:00:00.000', 60, 'scheduled', 0, 'cmlg5xdrg000lvfq8cd5n35j3', 'cmlg5xdrg000mvfq8v73sd2su', '2026-02-10 05:30:54.234', '2026-02-10 05:30:54.234', NULL, NULL),
('cmlg5xeai001nvfq8uruknnxi', 'Guitar', 'Skateboarding Basics', '2024-01-20 00:00:00.000', 60, 'completed', 50, 'cmlg5xdrg000kvfq8doserl9b', 'cmlg5xdrg000jvfq8bw9se0t5', '2026-02-10 05:30:54.234', '2026-02-10 05:30:54.234', NULL, NULL),
('cmlg5xeai001ovfq8utsqpkfe', 'Video Editing', 'Python Basics', '2024-01-15 00:00:00.000', 60, 'completed', 50, 'cmlg5xdrg000jvfq8bw9se0t5', 'cmlg5xdqd000ivfq8xrykykam', '2026-02-10 05:30:54.234', '2026-02-10 05:30:54.234', NULL, NULL),
('cmlghjzew001hvfzglu7q7b09', 'python', 'Aviraj Ingle', '2026-02-10 11:30:00.000', 45, 'cancelled', 0, 'cmlgfqzaq000nvf2kdwhfl5xx', 'cmlg61hy30000vfx0a7hry4o6', '2026-02-10 10:56:23.805', '2026-02-11 12:14:35.326', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `skill`
--
DROP TABLE IF EXISTS `skill`;

CREATE TABLE `skill` (
  `id` varchar(191) NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `skill`
--

INSERT INTO `skill` (`id`, `name`, `category`, `created_at`) VALUES
('cmlg5xd3g0000vfq8l54omozd', 'Guitar', 'Music', '2026-02-10 05:30:52.676'),
('cmlg5xd3g0001vfq8dv0t85wt', 'Coding', 'Tech', '2026-02-10 05:30:52.676'),
('cmlg5xd4i0002vfq8v3pyppgn', 'Piano', 'Music', '2026-02-10 05:30:52.676'),
('cmlg5xd4i0003vfq8v4f2otz8', 'Python', 'Tech', '2026-02-10 05:30:52.677'),
('cmlg5xd4j0004vfq8j0w6rqi1', 'Web Development', 'Tech', '2026-02-10 05:30:52.676'),
('cmlg5xd7a0005vfq84qxswzhz', 'Video Editing', 'Creative', '2026-02-10 05:30:52.677'),
('cmlg5xd7a0006vfq8ooymxofe', 'Spanish', 'Language', '2026-02-10 05:30:52.677'),
('cmlg5xd7a0007vfq8q51f8f8v', 'React', 'Tech', '2026-02-10 05:30:52.677'),
('cmlg5xd880008vfq8w678hazd', 'Japanese', 'Language', '2026-02-10 05:30:52.677'),
('cmlg5xd880009vfq8numuig6h', 'French', 'Language', '2026-02-10 05:30:52.677'),
('cmlg5xd95000avfq8gc8toqvp', 'Photography', 'Creative', '2026-02-10 05:30:52.677'),
('cmlg5xda2000bvfq8rmgtnc85', 'Skateboarding', 'Sports', '2026-02-10 05:30:52.677'),
('cmlg5xda3000cvfq8tdptjem7', 'Graphic Design', 'Creative', '2026-02-10 05:30:52.677'),
('cmlg5xdaz000dvfq84t81p6s4', 'Yoga', 'Sports', '2026-02-10 05:30:52.677'),
('cmlg5xdaz000evfq8tt9s1sle', 'Cooking', 'Lifestyle', '2026-02-10 05:30:52.677'),
('cmlg5xdby000fvfq8oxzexbrx', 'Meditation', 'Lifestyle', '2026-02-10 05:30:52.677'),
('cmlg5xdcv000gvfq8j7g3se8x', 'Math', 'Academic', '2026-02-10 05:30:52.678'),
('cmlg5xdcv000hvfq8ty88zstz', 'Physics', 'Academic', '2026-02-10 05:30:52.677'),
('cmlgeiwzb0002vf2kygzr0a51', 'book reading', 'Other', '2026-02-10 09:31:35.159');

-- --------------------------------------------------------

--
-- Table structure for table `teachskill`
--
DROP TABLE IF EXISTS `teachskill`;

CREATE TABLE `teachskill` (
  `id` varchar(191) NOT NULL,
  `level` varchar(20) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `skill_id` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `teachskill`
--

INSERT INTO `teachskill` (`id`, `level`, `user_id`, `skill_id`, `created_at`) VALUES
('cmlg5xdy6000tvfq8zmytbmf4', 'Advanced', 'cmlg5xdrg000jvfq8bw9se0t5', 'cmlg5xd3g0001vfq8dv0t85wt', '2026-02-10 05:30:53.622'),
('cmlg5xdy6000uvfq8jgbz3f04', 'Advanced', 'cmlg5xdrg000jvfq8bw9se0t5', 'cmlg5xd4j0004vfq8j0w6rqi1', '2026-02-10 05:30:53.622'),
('cmlg5xdy7000wvfq8g0t7sf4m', 'Advanced', 'cmlg5xdrg000mvfq8v73sd2su', 'cmlg5xd3g0001vfq8dv0t85wt', '2026-02-10 05:30:53.791'),
('cmlg5xe2k0012vfq843kkdok4', 'Advanced', 'cmlg5xdrg000mvfq8v73sd2su', 'cmlg5xd7a0007vfq8q51f8f8v', '2026-02-10 05:30:53.791'),
('cmlg5xe2n0016vfq8svbqutll', 'Advanced', 'cmlg5xdrg000kvfq8doserl9b', 'cmlg5xda2000bvfq8rmgtnc85', '2026-02-10 05:30:53.792'),
('cmlg5xe4n001cvfq8tgzs45t8', 'Advanced', 'cmlg5xdrg000kvfq8doserl9b', 'cmlg5xd95000avfq8gc8toqvp', '2026-02-10 05:30:53.792'),
('cmlg5xe4n001dvfq8fx890c8m', 'Advanced', 'cmlg5xdrg000lvfq8cd5n35j3', 'cmlg5xd880009vfq8numuig6h', '2026-02-10 05:30:53.792'),
('cmlg5xe4n001evfq8x5ceuur9', 'Advanced', 'cmlg5xdrg000lvfq8cd5n35j3', 'cmlg5xd7a0006vfq8ooymxofe', '2026-02-10 05:30:53.792'),
('cmlgej79v0004vf2kdxc1nu51', 'Beginner', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xd4i0003vfq8v4f2otz8', '2026-02-10 09:31:48.499'),
('cmlgej7as0006vf2k06ijdl7u', 'Beginner', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xd4j0004vfq8j0w6rqi1', '2026-02-10 09:31:48.533'),
('cmlgej7c60008vf2kebqtp3c4', 'Beginner', 'cmlg61hy30000vfx0a7hry4o6', 'cmlg5xd7a0007vfq8q51f8f8v', '2026-02-10 09:31:48.582'),
('cmlgej7dc000avf2k0m0na1z6', 'Beginner', 'cmlg61hy30000vfx0a7hry4o6', 'cmlgeiwzb0002vf2kygzr0a51', '2026-02-10 09:31:48.624');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--
DROP TABLE IF EXISTS `user`;

CREATE TABLE `user` (
  `id` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `password` varchar(255) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `avatar` varchar(500) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `karma_points` int(11) NOT NULL DEFAULT 0,
  `sessions_completed` int(11) NOT NULL DEFAULT 0,
  `day_streak` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `latitude` double DEFAULT NULL,
  `longitude` double DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `location_updated_at` datetime(3) DEFAULT NULL,
  `fcm_token` varchar(500) DEFAULT NULL,
  `is_online` tinyint(1) NOT NULL DEFAULT 0,
  `last_seen_at` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `email`, `password`, `name`, `avatar`, `bio`, `karma_points`, `sessions_completed`, `day_streak`, `created_at`, `updated_at`, `latitude`, `longitude`, `city`, `country`, `location_updated_at`, `fcm_token`, `is_online`, `last_seen_at`) VALUES
('cmlg5xdqd000ivfq8xrykykam', 'test@seekho.com', '$2a$12$H6/hasGOsXDE8Mt113862OkXJ6.OWZ2U3YHeplTJzJr1YXToD7sfi', 'Test User', 'https://api.dicebear.com/7.x/avataaars/svg?seed=test', 'Test account for login functionality testing', 100, 0, 1, '2026-02-10 05:30:53.510', '2026-02-10 05:31:10.534', NULL, NULL, NULL, NULL, NULL, NULL, 1, '2026-02-10 05:31:10.524'),
('cmlg5xdrg000jvfq8bw9se0t5', 'alex@seekho.com', '$2a$12$H6/hasGOsXDE8Mt113862OkXJ6.OWZ2U3YHeplTJzJr1YXToD7sfi', 'Alex Chen', 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex', 'Full-stack developer passionate about teaching coding. Love to learn creative skills!', 450, 23, 7, '2026-02-10 05:30:53.549', '2026-02-10 05:30:53.549', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL),
('cmlg5xdrg000kvfq8doserl9b', 'maya@seekho.com', '$2a$12$H6/hasGOsXDE8Mt113862OkXJ6.OWZ2U3YHeplTJzJr1YXToD7sfi', 'Maya Rodriguez', 'https://api.dicebear.com/7.x/avataaars/svg?seed=maya', 'Professional skateboarder and photographer. Looking to expand my skillset!', 380, 19, 4, '2026-02-10 05:30:53.549', '2026-02-10 05:30:53.549', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL),
('cmlg5xdrg000lvfq8cd5n35j3', 'jordan@seekho.com', '$2a$12$H6/hasGOsXDE8Mt113862OkXJ6.OWZ2U3YHeplTJzJr1YXToD7sfi', 'Jordan Lee', 'https://api.dicebear.com/7.x/avataaars/svg?seed=jordan', 'Language enthusiast and tutor. Love meeting new people and exchanging knowledge!', 520, 31, 12, '2026-02-10 05:30:53.549', '2026-02-10 05:30:53.549', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL),
('cmlg5xdrg000mvfq8v73sd2su', 'sam@seekho.com', '$2a$12$H6/hasGOsXDE8Mt113862OkXJ6.OWZ2U3YHeplTJzJr1YXToD7sfi', 'Sam Taylor', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sam', 'Computer science student who loves teaching programming!', 290, 12, 3, '2026-02-10 05:30:53.549', '2026-02-10 05:30:53.549', NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL),
('cmlg61hy30000vfx0a7hry4o6', 'avraj.ingle@gmail.com', '$2a$12$MWSdwVl6xsneuIyn9D1WHu.aMnCgTFPudnN1s2GE2WXpaxzwCR13.', 'Aviraj Ingle', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wgARCALPBQADASIAAhEBAxEB/8QAGgABAQEBAQEBAAAAAAAAAAAAAAECAwQFBv/EABgBAQEBAQEAAAAAAAAAAAAAAAABAgME/9oADAMBAAIQAxAAAAKVZQCgIKJQLAoBSiKJaIpIoy1FiiKIpIoiiKIoiiKqCIolAAoiwiiKIqooiwAASiKIAACKWLAAIBIsCwBQIIBSAABFJQAAlALFIBRUgFCKIFAxnWTw8e3GzeN4s6ZslLKSkms6lZ0ILID7QFAolIKJQ', 'batman', 0, 0, 0, '2026-02-10 05:34:05.596', '2026-02-10 11:09:56.174', NULL, NULL, '', '', NULL, NULL, 0, '2026-02-10 11:09:56.172'),
('cmlgfqzaq000nvf2kdwhfl5xx', 'test1@gmail.com', '$2a$12$qD31HtmVvSXmrX0CrSiAbOScw1Dx6a6/gedknxTjeGva8.Q39R2mG', 'test1', 'https://api.dicebear.com/7.x/avataaars/svg?seed=test1%40gmail.com', NULL, 0, 0, 0, '2026-02-10 10:05:51.027', '2026-02-11 13:04:15.447', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-02-11 13:04:15.446'),
('cmlgfscfx000qvf2ki8hktznn', 'test2@gmail.com', '$2a$12$SAAKv76Q1ajIn8BAy7gRpO0cYEuenLWGBiGsqC6z7XCnVbLd/Dp6O', 'test2', 'https://api.dicebear.com/7.x/avataaars/svg?seed=test2%40gmail.com', NULL, 0, 0, 0, '2026-02-10 10:06:54.717', '2026-02-10 10:07:41.073', NULL, NULL, NULL, NULL, NULL, NULL, 0, '2026-02-10 10:07:41.072');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `conversation`
--
ALTER TABLE `conversation`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Conversation_user1Id_user2Id_key` (`user1_id`,`user2_id`),
  ADD KEY `Conversation_user1Id_idx` (`user1_id`),
  ADD KEY `Conversation_user2Id_idx` (`user2_id`),
  ADD KEY `Conversation_lastMessageAt_idx` (`last_message_at`);

--
-- Indexes for table `learnskill`
--
ALTER TABLE `learnskill`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `LearnSkill_userId_skillId_key` (`user_id`,`skill_id`),
  ADD KEY `LearnSkill_userId_idx` (`user_id`),
  ADD KEY `LearnSkill_skillId_idx` (`skill_id`);

--
-- Indexes for table `match`
--
ALTER TABLE `match`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Match_likerId_likeeId_key` (`liker_id`,`likee_id`),
  ADD KEY `Match_likerId_idx` (`liker_id`),
  ADD KEY `Match_likeeId_idx` (`likee_id`);

--
-- Indexes for table `message`
--
ALTER TABLE `message`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Message_conversationId_idx` (`conversation_id`),
  ADD KEY `Message_senderId_idx` (`sender_id`),
  ADD KEY `Message_createdAt_idx` (`created_at`);

--
-- Indexes for table `refreshtoken`
--
ALTER TABLE `refreshtoken`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `RefreshToken_token_key` (`token`),
  ADD KEY `RefreshToken_userId_idx` (`user_id`),
  ADD KEY `RefreshToken_token_idx` (`token`);

--
-- Indexes for table `reward`
--
ALTER TABLE `reward`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `rewardclaim`
--
ALTER TABLE `rewardclaim`
  ADD PRIMARY KEY (`id`),
  ADD KEY `RewardClaim_userId_idx` (`user_id`),
  ADD KEY `RewardClaim_rewardId_idx` (`reward_id`);

--
-- Indexes for table `session`
--
ALTER TABLE `session`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Session_teacherId_idx` (`teacher_id`),
  ADD KEY `Session_learnerId_idx` (`learner_id`);

--
-- Indexes for table `skill`
--
ALTER TABLE `skill`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Skill_name_key` (`name`);

--
-- Indexes for table `teachskill`
--
ALTER TABLE `teachskill`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `TeachSkill_userId_skillId_key` (`user_id`,`skill_id`),
  ADD KEY `TeachSkill_userId_idx` (`user_id`),
  ADD KEY `TeachSkill_skillId_idx` (`skill_id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `User_email_key` (`email`),
  ADD KEY `User_email_idx` (`email`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `conversation`
--
ALTER TABLE `conversation`
  ADD CONSTRAINT `Conversation_user1Id_fkey` FOREIGN KEY (`user1_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Conversation_user2Id_fkey` FOREIGN KEY (`user2_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `learnskill`
--
ALTER TABLE `learnskill`
  ADD CONSTRAINT `LearnSkill_skillId_fkey` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `LearnSkill_userId_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `match`
--
ALTER TABLE `match`
  ADD CONSTRAINT `Match_likeeId_fkey` FOREIGN KEY (`likee_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `Match_likerId_fkey` FOREIGN KEY (`liker_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `message`
--
ALTER TABLE `message`
  ADD CONSTRAINT `Message_conversationId_fkey` FOREIGN KEY (`conversation_id`) REFERENCES `conversation` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Message_senderId_fkey` FOREIGN KEY (`sender_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `refreshtoken`
--
ALTER TABLE `refreshtoken`
  ADD CONSTRAINT `RefreshToken_userId_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `rewardclaim`
--
ALTER TABLE `rewardclaim`
  ADD CONSTRAINT `RewardClaim_rewardId_fkey` FOREIGN KEY (`reward_id`) REFERENCES `reward` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `RewardClaim_userId_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `session`
--
ALTER TABLE `session`
  ADD CONSTRAINT `Session_learnerId_fkey` FOREIGN KEY (`learner_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `Session_teacherId_fkey` FOREIGN KEY (`teacher_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

COMMIT;
